import { Link } from "react-router-dom";

import { products } from "../../data/products";
import ProductCard from "./ProductCard";

const FeaturedProducts = () => {
  const featuredProducts = products.slice(0, 4);

  return (
    <section
      id="menu"
      className="border-b border-[#e8e4da] bg-[#f7f4ec] px-5 py-20 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
              Our favourites
            </p>

            <h2 className="display-font mt-2 text-4xl text-[#1d1d18] sm:text-5xl">
              The usual favourites
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
              Handpicked flavours that keep our customers coming back
              for just one more scoop.
            </p>
          </div>

          {/* View All */}
          <Link
            to="/menu"
            className="w-fit rounded-full border-2 border-pink-200 bg-white px-5 py-2.5 text-sm font-bold text-pink-600 transition hover:bg-pink-600 hover:text-white"
          >
            View All Flavours →
          </Link>

        </div>

        {/* Products */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default FeaturedProducts;