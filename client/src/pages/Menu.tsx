import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/home/ProductCard";
import { products } from "../data/products";

const categories = ["All", "Classic", "Chocolate", "Fruit", "Special"];

const Menu = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedCategory = searchParams.get("category");
  const selectedCategory = categories.includes(requestedCategory ?? "")
    ? requestedCategory ?? "All"
    : "All";

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesCategory =
          selectedCategory === "All" || product.category === selectedCategory;
        const query = searchTerm.trim().toLowerCase();
        const matchesSearch =
          !query ||
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query);

        return matchesCategory && matchesSearch;
      }),
    [searchTerm, selectedCategory],
  );

  return (
    <div className="min-h-screen bg-[#fbfaf7]">
      <section className="border-b border-[#e8e4da] bg-[#f4efe3] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
            Scooped fresh, every day
          </p>
          <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <h1 className="display-font max-w-3xl text-5xl leading-[1.03] text-[#1d1d18] sm:text-6xl">
              A little something for your sweet tooth.
            </h1>
            <p className="max-w-sm text-sm leading-6 text-[#68665d]">
              Every tub is churned in small batches with ingredients we know
              and love. Find your new favourite below.
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 py-10 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col gap-5 border-b border-[#e8e4da] pb-6 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full lg:max-w-sm">
              <span className="sr-only">Search flavours</span>
              <Search
                size={18}
                aria-hidden="true"
                className="absolute left-0 top-1/2 -translate-y-1/2 text-[#898579]"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Find a flavour"
                className="w-full border-b border-[#cfc9bb] bg-transparent py-3 pl-7 pr-9 text-sm text-[#1d1d18] outline-none placeholder:text-[#898579] focus:border-[#a33c55]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#898579] hover:text-[#a33c55]"
                >
                  <X size={16} />
                </button>
              )}
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal
                size={16}
                aria-hidden="true"
                className="mr-1 text-[#898579]"
              />
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selectedCategory === category}
                  onClick={() =>
                    setSearchParams(
                      category === "All" ? {} : { category },
                    )
                  }
                  className={`border px-4 py-2 text-xs font-semibold transition ${
                    selectedCategory === category
                      ? "border-[#c64b70] bg-[#c64b70] text-white"
                      : "border-[#d9d4c8] text-[#5d5b53] hover:border-[#c64b70] hover:text-[#c64b70]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6 mt-7 flex items-center justify-between">
            <p className="text-sm text-[#68665d]" aria-live="polite">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "flavour" : "flavours"}
              {selectedCategory !== "All" ? ` · ${selectedCategory}` : ""}
            </p>
            {(searchTerm || selectedCategory !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSearchParams({});
                }}
                className="text-xs font-semibold text-[#a33c55] underline underline-offset-4"
              >
                Clear filters
              </button>
            )}
          </div>

          {filteredProducts.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="border-y border-[#e8e4da] py-20 text-center">
              <p className="display-font text-3xl text-[#1d1d18]">
                Nothing in the case just yet.
              </p>
              <p className="mt-3 text-sm text-[#68665d]">
                Try another search or clear the filters to see all flavours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSearchParams({});
                }}
                className="mt-6 border-b border-[#1d1d18] pb-1 text-sm font-bold"
              >
                Show all flavours
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Menu;
