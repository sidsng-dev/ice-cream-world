import { useEffect, useState } from "react";
import { apiRequest, flavorToProduct, type Flavor } from "../lib/api";
import ProductCard from "../components/home/ProductCard";

const Drops = () => {
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<Flavor[]>("/api/drops")
      .then(setFlavors)
      .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : "The seasonal menu is unavailable."));
  }, []);

  return (
    <div className="min-h-screen bg-[#fbfaf7]">
      <header className="border-b border-[#e8e4da] bg-[#f4efe3] px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">Limited, by design</p>
          <h1 className="display-font mt-3 max-w-3xl text-5xl leading-tight text-[#1d1d18] sm:text-6xl">Small batches, while the season lasts.</h1>
          <p className="mt-5 max-w-xl text-sm leading-6 text-[#68665d]">A short run of flavors tied to the market, made in a small kitchen and never hurried.</p>
        </div>
      </header>
      <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 lg:px-10">
        {error ? <p role="alert" className="text-sm text-[#84364f]">{error}</p> : flavors.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {flavors.map((flavor) => (
              <article key={flavor.id} className="border border-[#e4dfd2]">
                <ProductCard product={flavorToProduct(flavor)} />
                <div className="border-t border-[#e4dfd2] bg-[#f7f4ec] p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a33c55]">From the kitchen</p>
                  <p className="mt-2 text-sm leading-6 text-[#68665d]">{flavor.description} Tasting notes: {flavor.tastingNotes}.</p>
                  <p className="mt-3 font-mono text-xs text-[#84364f]">{flavor.stock > 0 ? `${flavor.stock} portions left in this demo batch` : "Seasonal pause"} · {flavor.status.replace("_", " ")}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="border-y border-[#e8e4da] py-16 text-center text-sm text-[#68665d]">No seasonal batches are listed right now. Check back when the next market fruit arrives.</p>
        )}
      </div>
    </div>
  );
};

export default Drops;
