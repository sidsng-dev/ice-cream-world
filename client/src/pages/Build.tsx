import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Plus, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../context/useCart";
import { apiRequest, type Addon, type Flavor, type Quote } from "../lib/api";

interface ShopConfig {
  addons: Addon[];
}

const Build = () => {
  const { addCustomBuild } = useCart();
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [flavorIds, setFlavorIds] = useState<number[]>([1]);
  const [vesselId, setVesselId] = useState("cup");
  const [drizzleIds, setDrizzleIds] = useState<string[]>([]);
  const [toppingIds, setToppingIds] = useState<string[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const build = useMemo(() => ({ flavorIds, vesselId, drizzleIds, toppingIds }), [flavorIds, vesselId, drizzleIds, toppingIds]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<Flavor[]>("/api/flavors"),
      apiRequest<ShopConfig>("/api/config"),
    ]).then(([menu, config]) => {
      if (!active) return;
      setFlavors(menu);
      setAddons(config.addons);
    }).catch((requestError: unknown) => {
      if (active) setError(requestError instanceof Error ? requestError.message : "The builder could not load.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (flavors.length === 0) return;
    let active = true;
    apiRequest<Quote>("/api/quote", {
      method: "POST",
      body: JSON.stringify(build),
    }).then((result) => {
      if (active) {
        setQuote(result);
        setError("");
      }
    }).catch((requestError: unknown) => {
      if (active) {
        setQuote(null);
        setError(requestError instanceof Error ? requestError.message : "Could not price this build.");
      }
    });
    return () => { active = false; };
  }, [build, flavors.length]);

  const toggle = (id: string, values: string[], setValues: (value: string[]) => void, limit: number) => {
    setValues(values.includes(id) ? values.filter((value) => value !== id) : values.length < limit ? [...values, id] : values);
  };
  const selectedFlavor = flavors.find((flavor) => flavor.id === flavorIds[0]);
  const group = (name: Addon["group"]) => addons.filter((addon) => addon.group === name);

  if (loading) {
    return <div className="min-h-[65vh] animate-pulse bg-[#f4efe3]" aria-label="Loading builder" />;
  }

  return (
    <div className="min-h-screen bg-[#fbfaf7]">
      <header className="border-b border-[#e8e4da] bg-[#f4efe3] px-5 py-14 sm:px-8 lg:px-10 lg:py-18">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">The Sundae Workshop</p>
          <h1 className="display-font mt-3 max-w-3xl text-5xl leading-tight text-[#1d1d18] sm:text-6xl">A little of this. A little more of that.</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[#68665d]">Build a bowl your way. Price, weight, and allergen notes are checked against today’s menu.</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1180px] gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_390px] lg:px-10">
        <section className="space-y-10">
          <div>
            <div className="flex items-end justify-between border-b border-[#e8e4da] pb-3">
              <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">01 · Choose your scoops</p><p className="mt-1 text-xs text-[#68665d]">One to four scoops</p></div>
              <span className="font-mono text-xs text-[#68665d]">{flavorIds.length} / 4</span>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {flavors.map((flavor) => {
                const count = flavorIds.filter((id) => id === flavor.id).length;
                return (
                  <div key={flavor.id} className={`flex items-center gap-3 border p-3 ${count ? "border-[#c64b70] bg-[#faeaef]/60" : "border-[#e4dfd2]"}`}>
                    <img src={flavor.image} alt="" className="h-14 w-14 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="display-font truncate text-lg text-[#1d1d18]">{flavor.name}</p>
                      <p className="text-xs text-[#68665d]">₹{flavor.price} · {flavor.baseType}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFlavorIds([...flavorIds, flavor.id])}
                      disabled={flavor.status === "seasonal_pause" || flavorIds.length >= 4 || count >= flavor.stock}
                      className="flex h-9 min-w-9 items-center justify-center border border-[#d9d4c8] text-[#84364f] disabled:opacity-40"
                      aria-label={count ? `Add another ${flavor.name} scoop` : `Add ${flavor.name} scoop`}
                    >
                      {count ? <span className="font-mono text-sm">{count}</span> : <Plus size={16} />}
                    </button>
                    {count > 0 && <button type="button" onClick={() => setFlavorIds(flavorIds.filter((id, index) => id !== flavor.id || index !== flavorIds.lastIndexOf(flavor.id)))} className="text-xs text-[#68665d] underline">Remove</button>}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="border-b border-[#e8e4da] pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">02 · Pick a vessel</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {group("vessel").map((addon) => (
                <label key={addon.id} className={`flex cursor-pointer items-center justify-between border p-4 text-sm ${vesselId === addon.id ? "border-[#c64b70] bg-[#faeaef]/60" : "border-[#e4dfd2]"}`}>
                  <span><input type="radio" name="vessel" checked={vesselId === addon.id} onChange={() => setVesselId(addon.id)} className="mr-3 accent-[#c64b70]" />{addon.name}</span>
                  <span className="font-mono text-xs">₹{addon.price}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            {([
              ["03 · Add a drizzle", group("drizzle"), drizzleIds, setDrizzleIds, 2],
              ["04 · Add a topping", group("topping"), toppingIds, setToppingIds, 3],
            ] as const).map(([title, options, selected, setSelected, limit]) => (
              <div key={title}>
                <p className="border-b border-[#e8e4da] pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">{title}</p>
                <div className="mt-3 space-y-2">
                  {options.map((addon) => (
                    <label key={addon.id} className="flex cursor-pointer items-center justify-between border-b border-[#f0ece4] py-3 text-sm text-[#393830]">
                      <span><input type="checkbox" checked={selected.includes(addon.id)} onChange={() => toggle(addon.id, [...selected], setSelected, limit)} className="mr-3 accent-[#c64b70]" />{addon.name}</span>
                      <span className="font-mono text-xs">₹{addon.price}</span>
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-[10px] text-[#68665d]">Choose up to {limit}.</p>
              </div>
            ))}
          </div>
        </section>

        <aside className="h-fit border border-[#e4dfd2] bg-[#f7f4ec] lg:sticky lg:top-28">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#eee8dc]">
            {selectedFlavor && <img src={selectedFlavor.image} alt="Your sundae ingredients" className="h-full w-full object-cover" />}
            <span className="absolute bottom-4 left-4 bg-[#fbfaf7] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#84364f]">Made to order</span>
          </div>
          <div className="p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">Your build</p>
            <h2 className="display-font mt-2 text-3xl text-[#1d1d18]">The good kind of extra.</h2>
            {quote ? (
              <>
                <div className="mt-5 space-y-3 border-y border-[#dfd9cb] py-4 text-sm">
                  <div className="flex justify-between"><span className="text-[#68665d]">Scoop + extras</span><span className="font-mono">₹{quote.subtotal}</span></div>
                  <div className="flex justify-between text-xs text-[#68665d]"><span>Approx. weight</span><span className="font-mono">{quote.weightGrams} g</span></div>
                  <div className="flex justify-between pt-2"><span className="font-semibold">Total</span><span className="font-mono text-xl font-bold">₹{quote.itemTotal}</span></div>
                </div>
                <p className="mt-4 text-xs leading-5 text-[#68665d]">Allergens: {quote.allergens.length ? quote.allergens.join(", ") : "none listed"}</p>
                {quote.warnings.map((warning) => <p key={warning} role="status" className="mt-3 border-l-2 border-[#c64b70] bg-[#faeaef] px-3 py-2 text-xs leading-5 text-[#70404f]">{warning}</p>)}
                <button type="button" onClick={() => addCustomBuild(build, quote)} className="mt-6 flex w-full items-center justify-center gap-2 bg-[#c64b70] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#a83f60]"><ShoppingBag size={17} />Add this build</button>
                <Link to="/cart" className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-[#84364f]">View your bag <ArrowRight size={16} /></Link>
              </>
            ) : (
              <p role={error ? "alert" : undefined} className="mt-4 text-sm leading-6 text-[#84364f]">{error || "Preparing your quote…"}</p>
            )}
            {error && quote && <p role="alert" className="mt-3 text-xs text-[#84364f]">{error}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Build;
