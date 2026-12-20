import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest, flavorToProduct, type Flavor } from "../lib/api";
import ProductCard from "../components/home/ProductCard";

interface PairingResponse {
  flavor: string;
  pairings: (Flavor & { pairingNote: string })[];
  sauces: string[];
}

const Pairings = () => {
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [result, setResult] = useState<PairingResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<Flavor[]>("/api/flavors")
      .then((items) => {
        setFlavors(items);
        if (items[0]) setSelectedId(String(items[0].id));
      })
      .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : "The pairing menu is unavailable."));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    apiRequest<PairingResponse>(`/api/pairings?flavorId=${encodeURIComponent(selectedId)}`)
      .then(setResult)
      .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : "Pairings could not be found."));
  }, [selectedId]);

  const availableFlavors = flavors.filter((flavor) => flavor.stock > 0);

  return (
    <div className="min-h-screen bg-[#fbfaf7]">
      <header className="border-b border-[#e8e4da] bg-[#f4efe3] px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">A second scoop, considered</p>
          <h1 className="display-font mt-3 max-w-3xl text-5xl leading-tight text-[#1d1d18] sm:text-6xl">Find a flavor that gets along.</h1>
          <p className="mt-5 max-w-xl text-sm leading-6 text-[#68665d]">Choose a starting scoop and our kitchen notes will suggest contrasts in base and tasting mood.</p>
        </div>
      </header>
      <div className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 lg:px-10">
        <label className="block max-w-sm text-xs font-semibold text-[#68665d]">Start with a flavor
          <select value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setError(""); }} className="mt-2 block w-full border border-[#d9d4c8] bg-[#fbfaf7] px-4 py-3 text-sm text-[#1d1d18]">
            {availableFlavors.map((flavor) => <option key={flavor.id} value={flavor.id}>{flavor.name}</option>)}
          </select>
        </label>
        {error && <p role="alert" className="mt-6 text-sm text-[#84364f]">{error}</p>}
        {result && (
          <>
            <div className="mt-12 flex flex-col justify-between gap-5 border-b border-[#e8e4da] pb-5 sm:flex-row sm:items-end">
              <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">Good company for</p><h2 className="display-font mt-2 text-4xl text-[#1d1d18]">{result.flavor}</h2></div>
              <Link to="/build" className="inline-flex items-center gap-2 text-sm font-bold text-[#84364f]">Build the whole sundae <ArrowRight size={16} /></Link>
            </div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.pairings.map((flavor) => (
                <div key={flavor.id}>
                  <ProductCard product={flavorToProduct(flavor)} />
                  <p className="border-x border-b border-[#e4dfd2] bg-[#f7f4ec] p-4 text-xs leading-5 text-[#68665d]">{flavor.pairingNote}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 border-y border-[#e8e4da] py-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a33c55]">Try it with</p>
              <p className="mt-3 display-font text-2xl text-[#1d1d18]">{result.sauces.join(" · ")}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Pairings;
