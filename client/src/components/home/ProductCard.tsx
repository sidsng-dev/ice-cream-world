import { Heart, ShoppingCart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import type { Product } from "../../types/product";

interface ProductCardProps {
  product: Product;
}

const productImages: Record<number, string> = {
  1: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?auto=format&fit=crop&w=700&q=85",
  2: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=700&q=85",
  3: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=700&q=85",
  4: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85",
};

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();

  return (
    <article className="group overflow-hidden border border-[#e4dfd2] bg-[#fbfaf7] transition-all duration-300 hover:-translate-y-1 hover:border-[#cfc4ad]">

      {/* Product Image */}
      <Link
        to={`/product/${product.id}`}
        className="relative flex h-64 items-center justify-center overflow-hidden bg-[#eee8dc]"
        aria-label={`View ${product.name}`}
      >
        {/* Popular Badge */}
        {product.isPopular && (
          <span className="absolute left-4 top-4 z-10 bg-[#d94f70] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Popular
          </span>
        )}

        {/* Wishlist */}
        <button
          type="button"
          onClick={(event) => event.preventDefault()}
          aria-label={`Add ${product.name} to wishlist`}
          className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 text-gray-500 shadow-sm transition hover:text-pink-600"
        >
          <Heart size={18} />
        </button>

        <img
          src={productImages[product.id] ?? productImages[1]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </Link>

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
            className="flex items-center gap-2 border border-[#1d1d18] px-4 py-2.5 text-sm font-bold text-[#1d1d18] transition hover:bg-[#1d1d18] hover:text-white"
          >
            <ShoppingCart size={17} />
            Add
          </button>

        </div>
      </div>
    </article>
  );
};

export default ProductCard;