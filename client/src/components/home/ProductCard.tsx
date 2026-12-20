import { Heart, ShoppingCart, Star } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/useCart";
import type { Product } from "../../types/product";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();
  const [isWishlisted, setIsWishlisted] = useState(false);

  return (
    <article className="group overflow-hidden border border-[#e4dfd2] bg-[#fbfaf7] transition-all duration-300 hover:-translate-y-1 hover:border-[#cfc4ad]">

      {/* Product Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#eee8dc]">
        <Link
          to={`/product/${product.id}`}
          className="absolute inset-0"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
          {product.isPopular && (
            <span className="absolute left-4 top-4 z-10 bg-[#fbfaf7] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#84364f]">
              Small batch
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setIsWishlisted((current) => !current)}
          aria-pressed={isWishlisted}
          aria-label={`${isWishlisted ? "Remove" : "Add"} ${product.name} ${isWishlisted ? "from" : "to"} wishlist`}
          className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 text-gray-500 shadow-sm transition hover:text-[#d94f70]"
        >
          <Heart size={18} className={isWishlisted ? "fill-[#d94f70] text-[#d94f70]" : ""} />
        </button>
      </div>

      {/* Product Information */}
      <div className="p-5">

        {/* Category */}
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a33c55]">
          {product.category}
        </p>

        {/* Product Name */}
        <Link
          to={`/product/${product.id}`}
          className="display-font mt-1 block text-[22px] text-[#1d1d18] transition hover:text-[#a33c55]"
        >
          {product.name}
        </Link>

        {/* Description */}
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
          {product.description}
        </p>
        {product.tastingNotes && (
          <p className="mt-3 text-xs leading-5 text-[#68665d]">{product.tastingNotes}</p>
        )}
        {product.dietary && product.dietary.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.dietary.map((tag) => (
              <span key={tag} className="border border-[#dfd5c1] px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[#5d5b53]">{tag}</span>
            ))}
          </div>
        )}
        {product.allergens && (
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-[#84364f]">
            {product.allergens.length ? `Contains ${product.allergens.join(", ")}` : "No listed allergens"}
          </p>
        )}

        {/* Rating */}
        <div className="mt-4 flex items-center gap-1">
          <Star
            size={16}
            className="fill-yellow-400 text-yellow-400"
          />

          <span className="text-sm font-semibold text-gray-700">
            {product.rating}
          </span>

          <span className="text-xs text-gray-400">
            / 5
          </span>
        </div>

        {/* Price + Cart */}
        <div className="mt-5 flex items-center justify-between">

          <p className="text-xl font-black text-gray-900">
            ₹{product.price}
          </p>

          {/* Add to Cart */}
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className="flex items-center gap-2 bg-[#c64b70] px-4 py-2.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-[#a83f60] disabled:cursor-not-allowed disabled:bg-[#d9d4c8] disabled:text-[#68665d]"
          >
            <ShoppingCart size={17} />
            {product.stock === 0 ? "Sold out" : "Add"}
          </button>

        </div>
      </div>
    </article>
  );
};

export default ProductCard;