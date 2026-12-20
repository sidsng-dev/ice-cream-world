import { useEffect, useRef, useState, type FormEvent } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/useCart";
import { apiRequest } from "../lib/api";

interface DeliveryInfo {
  serviceable: boolean;
  message?: string;
  demoConfiguration?: boolean;
  deliveryDate?: string;
  cutoffTime?: string;
  dryIceDisclosure?: string;
  slots?: string[];
}

interface OrderResult {
  order: { id: string; total: number; status: string };
  payment?: { message: string };
}

const Cart = () => {
  const location = useLocation();
  const giftState = location.state as { gift?: boolean; giftRecipient?: string; giftNote?: string } | null;
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const estimatedDelivery = cartTotal >= 499 ? 0 : 49;
  const estimatedTotal = cartTotal + estimatedDelivery;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [isGift, setIsGift] = useState(Boolean(giftState?.gift));
  const [giftRecipient, setGiftRecipient] = useState(giftState?.giftRecipient ?? "");
  const [giftNote, setGiftNote] = useState(giftState?.giftNote ?? "");
  const [delivery, setDelivery] = useState<DeliveryInfo | null>(null);
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef<string | null>(null);

  useEffect(() => {
    idempotencyKey.current = null;
  }, [cartItems, postalCode, deliveryDate, deliverySlot, promoCode, name, email, phone, isGift, giftRecipient, giftNote]);

  const checkDelivery = async () => {
    setChecking(true);
    setError("");
    try {
      const result = await apiRequest<DeliveryInfo>("/api/serviceability", {
        method: "POST",
        body: JSON.stringify({ postalCode }),
      });
      setDelivery(result);
      setDeliveryDate(result.deliveryDate ?? "");
      setDeliverySlot(result.slots?.[0] ?? "");
      if (!result.serviceable) setError(result.message ?? "This PIN code is not serviceable.");
    } catch (requestError) {
      setDelivery(null);
      setError(requestError instanceof Error ? requestError.message : "Could not check delivery.");
    } finally {
      setChecking(false);
    }
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!delivery?.serviceable || !deliverySlot) {
      setError("Check your PIN code and choose a delivery slot first.");
      return;
    }
    setSubmitting(true);
    setError("");
    idempotencyKey.current ??= crypto.randomUUID();
    try {
      const result = await apiRequest<OrderResult>("/api/orders", {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey.current },
        body: JSON.stringify({
          customer: {
            name,
            email,
            phone,
            ...(isGift ? { giftRecipient, giftNote } : {}),
          },
          postalCode,
          deliveryDate,
          deliverySlot,
          promoCode: promoCode.trim() || undefined,
          lines: cartItems.map(({ product, quantity, customBuild }) => customBuild
            ? { ...customBuild, quantity }
            : { flavorId: product.id, quantity }),
        }),
      });
      setOrder(result);
      clearCart();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The order could not be created.");
    } finally {
      setSubmitting(false);
    }
  };

  if (order) {
    return (
      <section className="min-h-[65vh] bg-[#f4efe3] px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-2xl border border-[#e4dfd2] bg-[#fbfaf7] p-8 text-center sm:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">Order received</p>
          <h1 className="display-font mt-4 text-4xl text-[#1d1d18]">Your scoops are on the list.</h1>
          <p className="mt-4 text-sm leading-6 text-[#68665d]">Order {order.order.id} is saved as {order.order.status.replace("_", " ")}. Total: ₹{order.order.total}.</p>
          <p className="mt-3 border-l-2 border-[#c64b70] bg-[#f7f4ec] px-4 py-3 text-left text-sm leading-6 text-[#5d5b53]">{order.payment?.message}</p>
          <Link to="/menu" className="mt-8 inline-flex bg-[#c64b70] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#a83f60]">Back to the menu</Link>
        </div>
      </section>
    );
  }

  if (cartItems.length === 0) {
    return (
      <section className="min-h-[65vh] bg-[#f4efe3] px-5 py-20 sm:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center border border-[#e4dfd2] bg-[#fbfaf7] p-8 text-center sm:p-12">
          <ShoppingBag size={34} aria-hidden="true" className="text-[#a33c55]" />
          <h1 className="display-font mt-6 text-4xl text-[#1d1d18]">Your bag is taking a breather.</h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-[#68665d]">No scoops in here yet. Browse the cabinet and find something worth sharing.</p>
          <Link to="/menu" className="mt-7 bg-[#c64b70] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#a83f60]">Explore flavours</Link>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbfaf7] px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <div className="mx-auto max-w-[1180px]">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">Your order</p>
          <h1 className="display-font mt-2 text-4xl text-[#1d1d18] sm:text-5xl">Your little ice cream haul</h1>
          <p className="mt-2 text-sm text-[#68665d]">A few details, then we’ll check stock and arrange a cold-chain delivery.</p>
        </div>

        <div className="grid items-start gap-9 lg:grid-cols-[1fr_390px]">
          <div className="space-y-3">
            {cartItems.map((item) => (
              <article key={item.product.id} className="flex flex-col gap-4 border-b border-[#e4dfd2] py-5 sm:flex-row sm:items-center">
                {item.customBuild ? (
                  <div className="aspect-square w-full shrink-0 overflow-hidden bg-[#eee8dc] sm:w-24">
                    <img src={item.product.image} alt={item.product.name} className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <Link to={`/product/${item.product.id}`} className="aspect-square w-full shrink-0 overflow-hidden bg-[#eee8dc] sm:w-24">
                    <img src={item.product.image} alt={item.product.name} className="h-full w-full object-cover" />
                  </Link>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a33c55]">{item.product.category}</p>
                  {item.customBuild ? (
                    <p className="display-font mt-1 text-[22px] text-[#1d1d18]">{item.product.name}</p>
                  ) : (
                    <Link to={`/product/${item.product.id}`} className="display-font mt-1 block text-[22px] text-[#1d1d18] hover:text-[#a33c55]">{item.product.name}</Link>
                  )}
                  <p className="mt-1 text-sm text-[#68665d]">₹{item.product.price} {item.customBuild ? "per build" : "per scoop"}</p>
                </div>
                <div className="flex items-center justify-between gap-5 sm:block">
                  <div className="flex items-center border border-[#d9d4c8]">
                    <button type="button" onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="p-2.5 text-[#5d5b53] hover:bg-[#eee8dc]" aria-label={`Decrease ${item.product.name} quantity`}><Minus size={16} /></button>
                    <span className="min-w-10 text-center text-sm font-bold text-[#1d1d18]">{item.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="p-2.5 text-[#5d5b53] hover:bg-[#eee8dc]" aria-label={`Increase ${item.product.name} quantity`}><Plus size={16} /></button>
                  </div>
                  <p className="mt-2 text-right text-sm font-semibold text-[#1d1d18]">₹{item.product.price * item.quantity}</p>
                </div>
                <button type="button" onClick={() => removeFromCart(item.product.id)} className="self-end p-2 text-[#898579] hover:text-[#a33c55] sm:self-center" aria-label={`Remove ${item.product.name} from cart`}><Trash2 size={18} /></button>
              </article>
            ))}

            <form onSubmit={submitOrder} className="space-y-6 border border-[#e4dfd2] bg-[#f7f4ec] p-5 sm:p-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">Cold-chain delivery</p>
                <h2 className="display-font mt-2 text-3xl text-[#1d1d18]">Where should we bring it?</h2>
                <p className="mt-2 text-xs leading-5 text-[#68665d]">Demo delivery zones are limited to selected Kolkata PIN codes.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-[#393830]">Your name
                  <input value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" className="mt-2 w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-3 text-sm" />
                </label>
                <label className="text-xs font-semibold text-[#393830]">Email
                  <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" className="mt-2 w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-3 text-sm" />
                </label>
                <label className="text-xs font-semibold text-[#393830]">Phone (optional)
                  <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" className="mt-2 w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-3 text-sm" />
                </label>
                <label className="text-xs font-semibold text-[#393830]">PIN code
                  <span className="mt-2 flex gap-2">
                    <input value={postalCode} onChange={(event) => { setPostalCode(event.target.value); setDelivery(null); }} required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="6 digits" className="min-w-0 flex-1 border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-3 text-sm" />
                    <button type="button" onClick={checkDelivery} disabled={checking || postalCode.length !== 6} className="bg-[#1d1d18] px-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{checking ? "Checking…" : "Check"}</button>
                  </span>
                </label>
              </div>

              {delivery?.serviceable && (
                <div className="grid gap-4 border-t border-[#e4dfd2] pt-5 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-[#393830]">Delivery date
                    <input type="date" min={delivery.deliveryDate} max={delivery.deliveryDate ? new Date(new Date(`${delivery.deliveryDate}T00:00:00Z`).getTime() + 30 * 86_400_000).toISOString().slice(0, 10) : undefined} value={deliveryDate} onChange={(event) => setDeliveryDate(event.target.value)} required className="mt-2 w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-3 text-sm" />
                  </label>
                  <label className="text-xs font-semibold text-[#393830]">Delivery window
                    <select value={deliverySlot} onChange={(event) => setDeliverySlot(event.target.value)} required className="mt-2 w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-3 text-sm">
                      {delivery.slots?.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                    </select>
                  </label>
                  <p className="text-xs leading-5 text-[#68665d] sm:col-span-2">Same-day cutoff: {delivery.cutoffTime}. {delivery.dryIceDisclosure} {delivery.demoConfiguration && "Demo service and time slots."}</p>
                </div>
              )}

              <div className="border-t border-[#e4dfd2] pt-5">
                <label className="flex items-center gap-3 text-sm font-semibold text-[#393830]">
                  <input type="checkbox" checked={isGift} onChange={(event) => setIsGift(event.target.checked)} className="accent-[#c64b70]" />
                  This is a gift
                </label>
                {isGift && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-[#393830]">Recipient name
                      <input value={giftRecipient} onChange={(event) => setGiftRecipient(event.target.value)} required maxLength={100} className="mt-2 w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-3 text-sm" />
                    </label>
                    <label className="text-xs font-semibold text-[#393830]">Gift note (240 characters)
                      <textarea value={giftNote} onChange={(event) => setGiftNote(event.target.value)} maxLength={240} rows={2} className="mt-2 w-full resize-y border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-3 text-sm" />
                    </label>
                  </div>
                )}
              </div>
              {error && <p role="alert" className="border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
              <button type="submit" disabled={!delivery?.serviceable || submitting} className="w-full bg-[#c64b70] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#a83f60] disabled:cursor-not-allowed disabled:opacity-40">
                {submitting ? "Saving your order…" : "Place pending-payment order"}
              </button>
              <p className="text-xs leading-5 text-[#68665d]">No payment is collected here. The order is recorded as pending payment for this local demo.</p>
            </form>
          </div>

          <aside className="h-fit border border-[#e4dfd2] bg-[#f7f4ec] p-6 lg:sticky lg:top-28">
            <h2 className="display-font text-2xl text-[#1d1d18]">A quick recap</h2>
            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-sm"><span className="text-[#68665d]">Items</span><span className="font-semibold text-[#1d1d18]">₹{cartTotal}</span></div>
              <div className="flex justify-between text-sm"><span className="text-[#68665d]">Estimated delivery</span><span className="font-semibold text-[#1d1d18]">{estimatedDelivery === 0 ? "Free" : `₹${estimatedDelivery}`}</span></div>
              <label className="block text-xs font-semibold text-[#68665d]">Promo code
                <input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} placeholder="WEEKEND20" className="mt-2 w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-2.5 text-sm text-[#1d1d18]" />
              </label>
              <div className="border-t border-[#dfd9cb] pt-4">
                <div className="flex justify-between"><span className="font-bold text-[#1d1d18]">Estimated total</span><span className="font-mono text-2xl font-bold text-[#1d1d18]">₹{estimatedTotal}</span></div>
                <p className="mt-2 text-xs leading-5 text-[#68665d]">Server pricing, promotion eligibility, delivery fee, and flavor stock are checked when the order is submitted.</p>
              </div>
            </div>
            <Link to="/menu" className="mt-6 block text-center text-sm font-semibold text-[#77746a] hover:text-[#a33c55]">Continue shopping</Link>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Cart;
