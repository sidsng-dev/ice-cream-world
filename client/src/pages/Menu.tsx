import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/home/ProductCard";
import { apiRequest, flavorToProduct, type Flavor } from "../lib/api";
import type { Product } from "../types/product";

const categories = ["All", "Classic", "Chocolate", "Fruit", "Small batch"];
const bases = ["", "gelato", "sorbet", "custard"];
const diets = ["", "vegan", "nut-free", "sugar-free"];
const notes = ["", "bright", "fruity", "comforting", "toasty", "fresh"];

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const query = searchParams.get("q") ?? "";
  const selectedCategory = searchParams.get("category") ?? "All";

  useEffect(() => {
    let active = true;
    const filterParams = new URLSearchParams(searchParams);
    filterParams.delete("q");
    const suffix = filterParams.size ? `?${filterParams.toString()}` : "";
    void Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError("");
      return apiRequest<Flavor[]>(`/api/flavors${suffix}`)
        .then((result) => {
          if (active) setFlavors(result);
        })
        .catch((requestError: unknown) => {
          if (active) setError(requestError instanceof Error ? requestError.message : "The flavor menu could not load.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });
    return () => {
      active = false;
    };
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return flavors
      .filter((flavor) => {
        if (!normalizedQuery) return true;
        return [
          flavor.name,
          flavor.description,
          flavor.tastingNotes,
          ...flavor.dietary,
          ...flavor.allergens,
        ].some((value) => value.toLowerCase().includes(normalizedQuery));
      })
      .map(flavorToProduct);
  }, [flavors, query]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams({});

  return (
    <div className="min-h-screen bg-[#fbfaf7]">
      <section className="border-b border-[#e8e4da] bg-[#f4efe3] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">Scooped fresh, every day</p>
          <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <h1 className="display-font max-w-3xl text-5xl leading-[1.03] text-[#1d1d18] sm:text-6xl">A little something for your sweet tooth.</h1>
            <p className="max-w-sm text-sm leading-6 text-[#68665d]">Small batches, seasonal ingredients, and tasting notes up front. Find the scoop that feels like yours.</p>
          </div>
        </div>
      </section>

      <section className="px-5 py-10 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col gap-5 border-b border-[#e8e4da] pb-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <label className="relative block w-full lg:max-w-sm">
                <span className="sr-only">Search flavours</span>
                <Search size={18} aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 text-[#898579]" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => updateParam("q", event.target.value)}
                  placeholder="Find a flavour, note, or allergen"
                  className="w-full border-b border-[#cfc9bb] bg-transparent py-3 pl-7 pr-9 text-sm text-[#1d1d18] outline-none placeholder:text-[#898579] focus:border-[#a33c55]"
                />
                {query && (
                  <button type="button" onClick={() => updateParam("q", "")} aria-label="Clear search" className="absolute right-0 top-1/2 -translate-y-1/2 text-[#898579] hover:text-[#a33c55]">
                    <X size={16} />
                  </button>
                )}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <SlidersHorizontal size={16} aria-hidden="true" className="mr-1 text-[#898579]" />
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={selectedCategory === category}
                    onClick={() => updateParam("category", category === "All" ? "" : category)}
                    className={`border px-4 py-2 text-xs font-semibold transition-colors duration-200 ${
                      selectedCategory === category
                        ? "border-[#c64b70] bg-[#c64b70] text-white"
                        : "border-[#d9d4c8] text-[#5d5b53] hover:border-[#c64b70] hover:text-[#a33c55]"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-xs font-semibold text-[#68665d]">
                Base
                <select value={searchParams.get("base") ?? ""} onChange={(event) => updateParam("base", event.target.value)} className="mt-2 block w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-2.5 text-sm text-[#1d1d18]">
                  {bases.map((base) => <option key={base} value={base}>{base || "Every base"}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-[#68665d]">
                Dietary
                <select value={searchParams.get("dietary") ?? ""} onChange={(event) => updateParam("dietary", event.target.value)} className="mt-2 block w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-2.5 text-sm text-[#1d1d18]">
                  {diets.map((diet) => <option key={diet} value={diet}>{diet || "Any dietary"}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-[#68665d]">
                Tasting mood
                <select value={searchParams.get("note") ?? ""} onChange={(event) => updateParam("note", event.target.value)} className="mt-2 block w-full border border-[#d9d4c8] bg-[#fbfaf7] px-3 py-2.5 text-sm text-[#1d1d18]">
                  {notes.map((note) => <option key={note} value={note}>{note || "Any mood"}</option>)}
                </select>
              </label>
            </div>
          </div>

          <div className="mb-6 mt-7 flex items-center justify-between">
            <p className="text-sm text-[#68665d]" aria-live="polite">
              {loading ? "Gathering today's flavours…" : `${filteredProducts.length} ${filteredProducts.length === 1 ? "flavour" : "flavours"}`}
            </p>
            {(searchParams.size > 0) && (
              <button type="button" onClick={clearFilters} className="text-xs font-semibold text-[#a33c55] underline underline-offset-4">Clear filters</button>
            )}
          </div>

          {error ? (
            <p role="alert" className="border border-[#e8e4da] px-5 py-8 text-sm text-[#84364f]">{error}</p>
          ) : loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-label="Loading flavours">
              {Array.from({ length: 4 }, (_, index) => <div key={index} className="aspect-[4/5] animate-pulse bg-[#f1ece2]" />)}
            </div>
          ) : filteredProducts.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product: Product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <div className="border-y border-[#e8e4da] py-20 text-center">
              <p className="display-font text-3xl text-[#1d1d18]">Nothing in the case just yet.</p>
              <p className="mt-3 text-sm text-[#68665d]">Try another search or clear the filters to see all flavours.</p>
              <button type="button" onClick={clearFilters} className="mt-6 border-b border-[#1d1d18] pb-1 text-sm font-bold">Show all flavours</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Menu;
