import { useState } from "react";
import {
  Menu,
  X,
  Search,
  User,
  ShoppingCart,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/useCart";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { cartCount } = useCart();

  const navLinks = [
    { label: "Menu", href: "/menu" },
    { label: "Build", href: "/build" },
    { label: "Drops", href: "/drops" },
    { label: "Pairings", href: "/pairings" },
    { label: "Gifts", href: "/gift" },
    { label: "Events", href: "/events" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8e4da] bg-[#fbfaf7]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-4 lg:px-10">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#a33c55] text-[11px] font-bold text-white">ICW</span>
          <span className="display-font text-[21px] leading-none text-[#1d1d18]">
            Ice Cream World
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className="text-[13px] font-semibold text-[#5d5b53] transition-colors duration-200 hover:text-[#a33c55]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">

          {/* Search */}
          <Link
            to="/menu"
            aria-label="Search flavours"
            className="rounded-full p-2 text-[#656359] transition hover:bg-[#eee8dc]"
          >
            <Search size={20} />
          </Link>

          {/* Account */}
          <Link
            to="/login"
            aria-label="Account"
            className="rounded-full p-2 text-[#656359] transition hover:bg-[#eee8dc]"
          >
            <User size={20} />
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative rounded-full p-2 text-[#656359] transition hover:bg-[#eee8dc]"
          >
            <ShoppingCart size={20} />

            {/* Dynamic Cart Count */}
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#a33c55] text-[10px] font-bold text-white">
              {cartCount}
            </span>
          </Link>

          {/* Order Now */}
          <Link
            to="/menu"
            className="ml-2 bg-[#c64b70] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a83f60]"
          >
            Order Now
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="rounded-lg p-2 text-[#5d5b53] transition hover:bg-[#eee8dc] lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="border-t border-[#e8e4da] bg-[#fbfaf7] px-5 py-5 shadow-lg lg:hidden">

          {/* Mobile Navigation */}
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg px-4 py-3 font-medium text-gray-700 transition hover:bg-[#faeaef] hover:text-[#a33c55]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile Cart */}
          <Link
            to="/cart"
            onClick={() => setIsMenuOpen(false)}
            className="mt-3 flex items-center justify-between rounded-lg px-4 py-3 font-medium text-gray-700 transition hover:bg-[#faeaef] hover:text-[#a33c55]"
          >
            <span className="flex items-center gap-2">
              <ShoppingCart size={18} />
              Shopping Cart
            </span>

            <span             className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#c64b70] px-1.5 text-xs font-bold text-white">
              {cartCount}
            </span>
          </Link>

          {/* Mobile Order Now */}
          <Link
            to="/menu"
            onClick={() => setIsMenuOpen(false)}
            className="mt-4 block w-full rounded-full bg-[#c64b70] py-3 text-center font-semibold text-white transition hover:bg-[#a83f60]"
          >
            Order Now
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;