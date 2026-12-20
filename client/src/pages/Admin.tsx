import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { apiRequest, type Flavor } from "../lib/api";

interface AdminOrder {
  id: string;
  status: string;
  total: number;
  created_at: string;
}

interface Promotion {
  code: string;
  description: string;
  percentOff: number;
  minimumTotal: number;
  enabled: number;
}

const Admin = () => {
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [code, setCode] = useState("");
  const [percentOff, setPercentOff] = useState(10);
  const [minimumTotal, setMinimumTotal] = useState(0);
  const [ticket, setTicket] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    setError("");
    try {
      const [menu, orderRows, promoRows] = await Promise.all([
        apiRequest<Flavor[]>("/api/admin/flavors"),
        apiRequest<AdminOrder[]>("/api/orders"),
        apiRequest<Promotion[]>("/api/admin/promotions"),
      ]);
      setFlavors(menu);
      setOrders(orderRows);
      setPromotions(promoRows);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Staff data could not load.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(refresh);
  }, []);

  const updateFlavor = async (flavor: Flavor, availability: string, stock: number) => {
    setError("");
    setNotice("");
    try {
      const updated = await apiRequest<Flavor>(`/api/admin/flavors/${flavor.id}`, {
        method: "PATCH",
        body: JSON.stringify({ availability, stock }),
      });
      setFlavors((items) => items.map((item) => item.id === updated.id ? updated : item));
      setNotice(`${updated.name} availability updated.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Availability could not be updated.");
    }
  };

  const savePromotion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await apiRequest("/api/admin/promotions", {
        method: "POST",
        body: JSON.stringify({ code, percentOff, minimumTotal }),
      });
      setCode("");
      setNotice("Promotion saved.");
      await refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Promotion could not be saved.");
    }
  };

  const togglePromotion = async (promo: Promotion) => {
    setError("");
    setNotice("");
    try {
      await apiRequest(`/api/admin/promotions/${encodeURIComponent(promo.code)}`, {
        method: "PATCH",
        body: JSON.stringify({ enabled: !promo.enabled }),
      });
      setPromotions((items) => items.map((item) => item.code === promo.code
        ? { ...item, enabled: promo.enabled ? 0 : 1 }
        : item));
      setNotice(`${promo.code} ${promo.enabled ? "disabled" : "enabled"}.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Promotion could not be updated.");
    }
  };

  const getTicket = async (orderId: string) => {
    setError("");
    try {
      const result = await apiRequest<{
        orderId: string;
        status: string;
        deliveryDate: string;
        deliverySlot: string;
        customer: { name: string; giftRecipient?: string; giftNote?: string };
        lines: unknown[];
        kitchenNotes: string;
      }>(`/api/admin/orders/${orderId}/ticket`);
      setTicket([
        `ORDER ${result.orderId}`,
        `${result.status} · ${result.deliveryDate} · ${result.deliverySlot}`,
        `Customer: ${result.customer.name}`,
        result.customer.giftRecipient ? `Gift for: ${result.customer.giftRecipient}` : "",
        result.customer.giftNote ? `Gift note: ${result.customer.giftNote}` : "",
        `Items: ${result.lines.length}`,
        result.kitchenNotes,
      ].filter(Boolean).join("\n"));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Packing ticket could not be generated.");
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfaf7]">
      <header className="bg-[#11151f] px-5 py-12 text-[#fbfaf7] sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-[1180px] items-end justify-between gap-5">
          <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e9a1b4]">Staff workspace</p><h1 className="display-font mt-2 text-5xl">The back counter.</h1></div>
          <button type="button" onClick={() => void refresh()} className="border border-white/30 px-4 py-2 text-xs font-semibold">Refresh</button>
        </div>
      </header>
      <div className="mx-auto max-w-[1180px] space-y-12 px-5 py-10 sm:px-8 lg:px-10">
        {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-4 border-l-2 border-[#a33c55] bg-[#faeaef] px-4 py-4 text-sm text-[#70404f]"><span>{error}</span><Link to="/login" className="font-bold underline">Sign in with staff access</Link></div>}
        {notice && <p role="status" className="border-l-2 border-[#718a6d] bg-[#eef4eb] px-4 py-3 text-sm text-[#354532]">{notice}</p>}

        <section>
          <div className="flex items-end justify-between border-b border-[#e8e4da] pb-3"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">The cabinet</p><h2 className="display-font mt-1 text-3xl text-[#1d1d18]">Availability & stock</h2></div><span className="font-mono text-xs text-[#68665d]">{flavors.length} flavors</span></div>
          {loading && !flavors.length ? <p className="py-8 text-sm text-[#68665d]">Loading staff menu…</p> : (
            <div className="mt-4 divide-y divide-[#e8e4da]">
              {flavors.map((flavor) => (
                <FlavorStockRow key={flavor.id} flavor={flavor} onSave={updateFlavor} />
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">Kitchen tickets</p>
            <h2 className="display-font mt-1 text-3xl text-[#1d1d18]">Pending orders</h2>
            <div className="mt-4 divide-y divide-[#e8e4da] border-y border-[#e8e4da]">
              {orders.map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div><p className="font-mono text-xs text-[#68665d]">{order.id}</p><p className="mt-1 text-sm font-semibold text-[#1d1d18]">{order.status.replace("_", " ")} · ₹{order.total}</p></div>
                  <button type="button" onClick={() => void getTicket(order.id)} className="border border-[#d9d4c8] px-4 py-2 text-xs font-semibold hover:border-[#c64b70]">Packing ticket</button>
                </div>
              ))}
              {!orders.length && <p className="py-6 text-sm text-[#68665d]">No orders are on the board yet.</p>}
            </div>
            {ticket && <pre className="mt-4 whitespace-pre-wrap border border-[#d9d4c8] bg-[#f7f4ec] p-5 font-mono text-xs leading-6 text-[#393830]">{ticket}</pre>}
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">Promotions</p>
            <h2 className="display-font mt-1 text-3xl text-[#1d1d18]">A small nudge</h2>
            <form onSubmit={savePromotion} className="mt-4 space-y-4 border border-[#e4dfd2] bg-[#f7f4ec] p-5">
              <label className="block text-xs font-semibold text-[#68665d]">Code
                <input value={code} onChange={(event) => setCode(event.target.value)} required minLength={3} maxLength={24} className="mt-2 block w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-2.5 font-mono text-sm uppercase" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold text-[#68665d]">Percent off
                  <input type="number" min={1} max={80} value={percentOff} onChange={(event) => setPercentOff(Number(event.target.value))} className="mt-2 block w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-2.5 text-sm" />
                </label>
                <label className="text-xs font-semibold text-[#68665d]">Minimum ₹
                  <input type="number" min={0} max={100000} value={minimumTotal} onChange={(event) => setMinimumTotal(Number(event.target.value))} className="mt-2 block w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-2.5 text-sm" />
                </label>
              </div>
              <button type="submit" className="bg-[#c64b70] px-5 py-3 text-sm font-bold text-white">Save promotion</button>
            </form>
            <ul className="mt-4 divide-y divide-[#e8e4da] border-y border-[#e8e4da]">
              {promotions.map((promo) => (
                <li key={promo.code} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span className="font-mono font-semibold">{promo.code}</span>
                  <span className="text-[#68665d]">{promo.percentOff}% off over ₹{promo.minimumTotal}</span>
                  <button type="button" onClick={() => void togglePromotion(promo)} className="text-xs font-semibold text-[#84364f] underline">{promo.enabled ? "Disable" : "Enable"}</button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};

function FlavorStockRow({ flavor, onSave }: {
  flavor: Flavor;
  onSave: (flavor: Flavor, availability: string, stock: number) => Promise<void>;
}) {
  const [stock, setStock] = useState(flavor.stock);
  const [availability, setAvailability] = useState(flavor.status);
  return (
    <div className="grid gap-3 py-4 sm:grid-cols-[1fr_150px_130px_auto] sm:items-center">
      <div><p className="display-font text-xl text-[#1d1d18]">{flavor.name}</p><p className="text-xs text-[#68665d]">{flavor.category}</p></div>
      <label className="text-[10px] font-semibold uppercase tracking-wide text-[#68665d]">Status
        <select value={availability} onChange={(event) => setAvailability(event.target.value as Flavor["status"])} className="mt-1 block w-full border border-[#d9d4c8] bg-transparent px-2 py-2 text-xs normal-case tracking-normal">
          <option value="available">Available</option><option value="low_stock">Low stock</option><option value="seasonal_pause">Seasonal pause</option>
        </select>
      </label>
      <label className="text-[10px] font-semibold uppercase tracking-wide text-[#68665d]">Stock
        <input type="number" min={0} value={stock} onChange={(event) => setStock(Number(event.target.value))} className="mt-1 block w-full border border-[#d9d4c8] bg-transparent px-2 py-2 text-xs normal-case tracking-normal" />
      </label>
      <button type="button" onClick={() => void onSave(flavor, availability, stock)} className="border border-[#d9d4c8] px-4 py-2 text-xs font-semibold hover:border-[#c64b70]">Update</button>
    </div>
  );
}

export default Admin;
