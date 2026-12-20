import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { apiRequest, type Flavor } from "../lib/api";

const Counter = () => {
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(new Date());

  useEffect(() => {
    let active = true;
    const refresh = () => {
      apiRequest<Flavor[]>("/api/flavors")
        .then((items) => {
          if (active) {
            setFlavors(items);
            setUpdatedAt(new Date());
            setError("");
          }
        })
        .catch((requestError: unknown) => {
          if (active) setError(requestError instanceof Error ? requestError.message : "The menu could not refresh.");
        });
    };
    refresh();
    const timer = window.setInterval(refresh, 30_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  return (
    <div className="min-h-screen bg-[#11151f] text-[#fbfaf7]">
      <header className="border-b border-white/10 px-5 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#e9a1b4]">Ice Cream World · Counter</p><h1 className="display-font mt-2 text-5xl sm:text-6xl">Today’s cabinet.</h1></div>
          <p className="flex items-center gap-2 text-xs text-[#c5c6cb]"><Clock3 size={15} /> Refreshes every 30 seconds · updated {updatedAt.toLocaleTimeString()}</p>
        </div>
      </header>
      <main className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8 lg:px-12">
        {error && <p role="alert" className="mb-6 border-l-2 border-[#e9a1b4] bg-white/5 px-4 py-3 text-sm text-[#f4c7d4]">{error}</p>}
        <div className="grid gap-px bg-white/15 sm:grid-cols-2 lg:grid-cols-3">
          {flavors.map((flavor) => (
            <article key={flavor.id} className="grid grid-cols-[1fr_auto] gap-5 bg-[#11151f] p-5 sm:p-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#e9a1b4]">{flavor.category} · {flavor.baseType}</p>
                <h2 className="display-font mt-2 text-3xl">{flavor.name}</h2>
                <p className="mt-2 text-xs leading-5 text-[#c5c6cb]">{flavor.tastingNotes}</p>
                <p className="mt-4 text-[10px] uppercase tracking-wide text-[#999ba3]">{flavor.allergens.length ? `Allergens: ${flavor.allergens.join(", ")}` : "No listed allergens"}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xl">₹{flavor.price}</p>
                <p className={`mt-3 text-[10px] font-bold uppercase tracking-wider ${flavor.status === "available" ? "text-[#b9d8bd]" : flavor.status === "low_stock" ? "text-[#f2c689]" : "text-[#e9a1b4]"}`}>
                  {flavor.status === "available" ? "Available" : flavor.status === "low_stock" ? `Low · ${flavor.stock}` : "Seasonal pause"}
                </p>
              </div>
            </article>
          ))}
        </div>
        {!flavors.length && !error && <p className="py-16 text-center text-sm text-[#c5c6cb]">Loading the cabinet…</p>}
      </main>
    </div>
  );
};

export default Counter;
