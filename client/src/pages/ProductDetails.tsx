import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";
import { useCart } from "../context/useCart";
import { products } from "../data/products";
import { apiRequest, flavorToProduct, type Flavor } from "../lib/api";
import type { Product } from "../types/product";
import Toast from "../components/common/Toast";
import ProductCard from "../components/home/ProductCard";

const ProductDetails = () => {
  const { addToCart } = useCart();
  const { id } = useParams();
  const [product, setProduct] = useState<Product | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<Flavor[]>("/api/flavors")
      .then((flavors) => {
        const flavor = flavors.find((item) => item.id === Number(id));
        if (!flavor) {
          setLoadError("We couldn't find that flavour.");
          return;
        }
        if (active) setProduct(flavorToProduct(flavor));
      })
      .catch((requestError: unknown) => {
        if (active) setLoadError(requestError instanceof Error ? requestError.message : "The flavor details could not load.");
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!showToast) return;
    const timer = setTimeout(() => setShowToast(false), 2500);
    return () => clearTimeout(timer);
  }, [showToast]);

  if (!product) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#fbfaf7] px-5 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
          {loadError ? "Not in the cabinet" : "From today’s cabinet"}
        </p>
        <h1 className="display-font mt-3 text-4xl text-[#1d1d18]">
          {loadError || "Finding your flavor…"}
        </h1>
        <Link
          to="/menu"
          className="mt-7 inline-flex items-center gap-2 border-b border-[#1d1d18] pb-2 text-sm font-bold"
        >
          <ArrowLeft size={16} />
          Back to the menu
        </Link>
      </div>
    );
  }

  const suggestions = products
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  return (
    <div className="bg-[#fbfaf7]">
      {showToast && (
        <Toast
          message={`${product.name} added to cart`}
          onClose={() => setShowToast(false)}
        />
      )}

      <section className="px-5 py-8 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1180px]">
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#68665d] transition hover:text-[#a33c55]"
          >
            <ArrowLeft size={16} />
            All flavours
          </Link>

          <div className="mt-7 grid border border-[#e4dfd2] bg-[#f7f4ec] lg:grid-cols-2">
            <div className="relative min-h-[360px] overflow-hidden bg-[#eee8dc] sm:min-h-[520px]">
              <img
                src={product.image}
                alt={product.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
              {product.isPopular && (
                <span className="absolute left-5 top-5 bg-[#fbfaf7] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a33c55]">
                  A local favourite
                </span>
              )}
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-12 lg:p-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
                {product.category} · made in small batches
              </p>
              <h1 className="display-font mt-3 text-4xl leading-tight text-[#1d1d18] sm:text-5xl">
                {product.name}
              </h1>

              <div className="mt-5 flex items-center gap-2 text-sm text-[#68665d]">
                <Star size={16} className="fill-[#d1a353] text-[#d1a353]" />
                <span className="font-semibold text-[#1d1d18]">
                  {product.rating}
                </span>
                <span>out of 5</span>
              </div>

              <p className="mt-6 max-w-lg text-[15px] leading-7 text-[#68665d]">
                {product.description} Churned fresh and packed cold, ready for
                a quiet treat or a table full of friends.
              </p>
              {product.tastingNotes && (
                <p className="mt-4 text-sm text-[#5d5b53]"><span className="font-semibold">Tasting notes</span> · {product.tastingNotes}</p>
              )}
              {product.allergens && (
                <p className="mt-2 text-xs leading-5 text-[#84364f]"><span className="font-bold uppercase tracking-wide">Allergens</span> · {product.allergens.length ? product.allergens.join(", ") : "none listed"}</p>
              )}
              {product.status === "low_stock" && (
                <p className="mt-3 text-xs font-semibold text-[#84364f]">A short run · {product.stock} portions left</p>
              )}

              <div className="mt-8 border-y border-[#dfd9cb] py-5">
                <div className="flex items-center justify-between gap-5">
                  <div>
                    <p className="text-2xl font-bold text-[#1d1d18]">
                      ₹{product.price * quantity}
                    </p>
                    <p className="mt-1 text-xs text-[#898579]">
                      ₹{product.price} per scoop
                    </p>
                  </div>
                  <div className="flex items-center border border-[#d9d4c8]">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((current) => Math.max(1, current - 1))
                      }
                      className="p-3 text-[#5d5b53] transition hover:bg-[#eee8dc]"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="min-w-10 text-center text-sm font-bold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((current) => Math.min(20, current + 1))}
                      disabled={quantity >= 20}
                      className="p-3 text-[#5d5b53] transition hover:bg-[#eee8dc]"
                      aria-label="Increase quantity"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => {
                    addToCart(product, quantity);
                    setShowToast(true);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-2 bg-[#c64b70] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#a83f60] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ShoppingBag size={17} />
                  {product.stock === 0 ? "Seasonal pause" : "Add to bag"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsWishlisted((current) => !current)}
                  aria-pressed={isWishlisted}
                  aria-label={isWishlisted ? "Remove from favourites" : "Save to favourites"}
                  className="border border-[#d9d4c8] p-3.5 text-[#5d5b53] transition hover:border-[#d94f70] hover:text-[#d94f70]"
                >
                  <Heart
                    size={18}
                    className={isWishlisted ? "fill-[#d94f70] text-[#d94f70]" : ""}
                  />
                </button>
              </div>

              <div className="mt-6 flex items-start gap-2 text-xs leading-5 text-[#77746a]">
                <Check size={15} className="mt-0.5 shrink-0 text-[#c64b70]" />
                <span>Made fresh daily · Delivered chilled across Kolkata</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#e8e4da] bg-[#f7f4ec] px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
            For another day
          </p>
          <h2 className="display-font mt-2 text-4xl text-[#1d1d18]">
            You might also like
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {suggestions.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetails;
