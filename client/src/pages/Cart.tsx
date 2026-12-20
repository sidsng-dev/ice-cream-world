import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useCart } from "../context/CartContext";

const Cart = () => {
  const {
    cartItems,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const deliveryFee = cartTotal >= 499 ? 0 : 49;
  const weekendDiscount = cartTotal >= 499 ? Math.round(cartTotal * 0.2) : 0;
  const amountToFreeDelivery = Math.max(0, 499 - cartTotal);

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <div className="min-h-[70vh] bg-[#f4efe3] px-5 py-16 sm:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center justify-center text-center">

          <div className="flex h-20 w-20 items-center justify-center border border-[#dfd5c1] bg-[#fbfaf7]">
            <ShoppingBag
              size={34}
              className="text-[#a33c55]"
            />
          </div>

          <h1 className="display-font mt-6 text-4xl text-[#1d1d18]">
            Your bag is taking a breather.
          </h1>

          <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
            No scoops in here yet. Browse the cabinet and find something
            worth sharing.
          </p>

          <Link
            to="/menu"
            className="mt-7 bg-[#c64b70] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#a83f60]"
          >
            Explore Flavours
          </Link>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbfaf7] px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <div className="mx-auto max-w-[1180px]">

        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
            Your order
          </p>

          <h1 className="display-font mt-2 text-4xl text-[#1d1d18] sm:text-5xl">
            Your little ice cream haul
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Your scoops are packed. Check your order before arranging delivery.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">

          {/* Cart Items */}
          <div className="space-y-4">

            {cartItems.map((item) => (
              <div
                key={item.product.id}
                className="flex flex-col gap-5 border-b border-[#e4dfd2] bg-[#fbfaf7] py-5 sm:flex-row sm:items-center"
              >

                {/* Product Visual */}
                <Link
                  to={`/product/${item.product.id}`}
                  className="h-32 w-full shrink-0 overflow-hidden bg-[#eee8dc] sm:h-28 sm:w-28"
                >
                  <img src={item.product.image} alt={item.product.name} className="h-full w-full object-cover" />
                </Link>

                {/* Product Info */}
                <div className="min-w-0 flex-1">

                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a33c55]">
                    {item.product.category}
                  </p>

                  <Link
                    to={`/product/${item.product.id}`}
                    className="display-font mt-1 block text-[22px] text-[#1d1d18] hover:text-[#a33c55]"
                  >
                    {item.product.name}
                  </Link>

                  <p className="mt-1 text-sm text-gray-500">
                    ₹{item.product.price} per scoop
                  </p>

                </div>

                {/* Quantity */}
                <div>
                  <p className="mb-2 text-xs font-semibold text-gray-400">
                    Quantity
                  </p>

                  <div className="flex w-fit items-center border border-[#d9d4c8]">

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          item.product.id,
                          item.quantity - 1
                        )
                      }
                      className="p-2.5 text-[#5d5b53] transition hover:bg-[#eee8dc]"
                      aria-label={`Decrease ${item.product.name} quantity`}
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-10 text-center text-sm font-bold text-[#1d1d18]">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          item.product.id,
                          item.quantity + 1
                        )
                      }
                      className="p-2.5 text-[#5d5b53] transition hover:bg-[#eee8dc]"
                      aria-label={`Increase ${item.product.name} quantity`}
                    >
                      <Plus size={16} />
                    </button>

                  </div>
                </div>

                {/* Item Total */}
                <div className="flex items-center justify-between gap-5 sm:block sm:text-right">

                  <div>
                    <p className="text-xs font-semibold text-gray-400">
                      Item Total
                    </p>

                    <p className="mt-1 text-lg font-bold text-[#1d1d18]">
                      ₹{item.product.price * item.quantity}
                    </p>
                  </div>

                  {/* Remove */}
                  <button
                    type="button"
                    onClick={() =>
                      removeFromCart(item.product.id)
                    }
                    className="p-2.5 text-[#898579] transition hover:bg-red-50 hover:text-red-500"
                    aria-label={`Remove ${item.product.name} from cart`}
                  >
                    <Trash2 size={18} />
                  </button>

                </div>

              </div>
            ))}

            {/* Clear Cart */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={clearCart}
                className="text-sm font-semibold text-[#898579] transition hover:text-red-500"
              >
                Clear Cart
              </button>
            </div>

          </div>

          {/* Order Summary */}
          <aside className="h-fit border border-[#e4dfd2] bg-[#f7f4ec] p-6 lg:sticky lg:top-28">

            <h2 className="display-font text-2xl text-[#1d1d18]">
              A quick recap
            </h2>
            {amountToFreeDelivery > 0 && (
              <p className="mt-3 border-l-2 border-[#a33c55] pl-3 text-xs leading-5 text-[#68665d]">
                Add ₹{amountToFreeDelivery} more for free delivery.
              </p>
            )}

            <div className="mt-6 space-y-4">

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">
                  Subtotal
                </span>

                <span className="font-semibold text-[#1d1d18]">
                  ₹{cartTotal}
                </span>
              </div>

              {weekendDiscount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">
                    Weekend offer (20%)
                  </span>

                  <span className="font-semibold text-[#b74466]">
                    −₹{weekendDiscount}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">
                  Delivery
                </span>

                <span className="font-semibold text-[#b74466]">
                {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                </span>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between">
                  <span className="font-bold text-[#1d1d18]">
                    Total
                  </span>

                  <span className="text-2xl font-bold text-[#1d1d18]">
                    ₹{cartTotal - weekendDiscount + deliveryFee}
                  </span>
                </div>
              </div>

            </div>

            {/* Checkout */}
            <a
              href="tel:+919876543210"
              className="mt-7 block w-full bg-[#c64b70] py-3.5 text-center text-sm font-bold text-white transition hover:bg-[#a83f60]"
            >
              Call to arrange delivery
            </a>

            <Link
              to="/menu"
              className="mt-3 block text-center text-sm font-semibold text-[#77746a] transition hover:text-[#a33c55]"
            >
              ← Continue Shopping
            </Link>

          </aside>

        </div>
      </div>
    </div>
  );
};

export default Cart;