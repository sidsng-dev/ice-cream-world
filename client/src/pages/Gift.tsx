import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, type Flavor, type Quote } from "../lib/api";
import { useCart } from "../context/useCart";

const Gift = () => {
  const navigate = useNavigate();
  const { addCustomBuild } = useCart();
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [flavorId, setFlavorId] = useState("");
  const [recipient, setRecipient] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<Flavor[]>("/api/flavors").then((items) => {
      setFlavors(items.filter((item) => item.stock > 0));
      if (items.find((item) => item.stock > 0)) setFlavorId(String(items.find((item) => item.stock > 0)?.id));
    }).catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : "The gift menu could not load."));
  }, []);

  const addGift = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const build = { flavorIds: [Number(flavorId)], vesselId: "pint", drizzleIds: [], toppingIds: [] };
    try {
      const quote = await apiRequest<Quote>("/api/quote", {
        method: "POST",
        body: JSON.stringify(build),
      });
      addCustomBuild(build, quote);
      navigate("/cart", { state: { gift: true, giftRecipient: recipient, giftNote: note } });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The gift could not be added.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-[#f4efe3] px-5 py-14 sm:px-8 lg:py-20">
      <div className="mx-auto grid max-w-[1080px] border border-[#e4dfd2] bg-[#fbfaf7] lg:grid-cols-[1fr_0.9fr]">
        <div className="relative min-h-[330px] overflow-hidden lg:min-h-[620px]">
          <img src="https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?fit=crop&w=1200&q=85&fm=webp" alt="A small-batch pint ready to share" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[#1d1d18]/15" />
          <p className="display-font absolute bottom-7 left-7 max-w-xs text-4xl leading-tight text-white">A thoughtful little thing for their freezer.</p>
        </div>
        <form onSubmit={addGift} className="flex flex-col justify-center p-7 sm:p-11">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">The melt-proof gift</p>
          <h1 className="display-font mt-3 text-4xl text-[#1d1d18] sm:text-5xl">Send a pint, with a note.</h1>
          <p className="mt-4 text-sm leading-6 text-[#68665d]">Pick a flavor and add a digital card. Choose the delivery date and PIN code at checkout.</p>
          <label className="mt-7 text-xs font-semibold text-[#393830]">Pint flavor
            <select value={flavorId} onChange={(event) => setFlavorId(event.target.value)} required className="mt-2 block w-full border border-[#d9d4c8] bg-transparent px-4 py-3 text-sm">
              {flavors.map((flavor) => <option key={flavor.id} value={flavor.id}>{flavor.name} · ₹{flavor.price}</option>)}
            </select>
          </label>
          <label className="mt-5 text-xs font-semibold text-[#393830]">Recipient
            <input value={recipient} onChange={(event) => setRecipient(event.target.value)} required maxLength={100} className="mt-2 block w-full border border-[#d9d4c8] bg-transparent px-4 py-3 text-sm" />
          </label>
          <label className="mt-5 text-xs font-semibold text-[#393830]">Your note
            <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={240} rows={4} placeholder="A little message for the card…" className="mt-2 block w-full resize-y border border-[#d9d4c8] bg-transparent px-4 py-3 text-sm" />
            <span className="mt-1 block text-right font-mono text-[10px] text-[#898579]">{note.length} / 240</span>
          </label>
          {error && <p role="alert" className="mt-5 text-sm text-[#84364f]">{error}</p>}
          <button type="submit" disabled={!flavorId || saving} className="mt-7 bg-[#c64b70] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#a83f60] disabled:opacity-50">{saving ? "Preparing your gift…" : "Continue to delivery"}</button>
        </form>
      </div>
    </div>
  );
};

export default Gift;
