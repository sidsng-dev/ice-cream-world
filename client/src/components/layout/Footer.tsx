import { Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer id="contact" className="bg-[#84364f] text-[#fff9f0]">
      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
        <div className="grid gap-10 border-b border-white/15 pb-10 md:grid-cols-[1.4fr_0.7fr_0.9fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#a33c55] text-[10px] font-bold text-white">
                ICW
              </span>
              <span className="display-font text-2xl">Ice Cream World</span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-[#b8b5aa]">
              Small-batch scoops made for slow afternoons, birthday tables, and
              the walk home.
            </p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#d9cdb7]">
              Made with care in Kolkata
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#d9cdb7]">
              Find your way
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#b8b5aa]">
              <li><Link to="/" className="transition hover:text-white">Home</Link></li>
              <li><Link to="/menu" className="transition hover:text-white">The menu</Link></li>
              <li><Link to="/drops" className="transition hover:text-white">Seasonal drops</Link></li>
              <li><Link to="/club" className="transition hover:text-white">The Pint Club</Link></li>
              <li><Link to="/events" className="transition hover:text-white">Events & catering</Link></li>
              <li><Link to="/counter" className="transition hover:text-white">Live counter</Link></li>
              <li><Link to="/about" className="transition hover:text-white">Our story</Link></li>
              <li><Link to="/cart" className="transition hover:text-white">Your bag</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#d9cdb7]">
              Come say hello
            </h2>
            <div className="mt-5 space-y-4 text-sm text-[#b8b5aa]">
              <p className="flex items-start gap-3">
                <MapPin size={16} className="mt-0.5 shrink-0 text-[#d94f70]" />
                <span>Salt Lake, Kolkata<br />West Bengal, India</span>
              </p>
              <a href="tel:+919876543210" className="flex items-center gap-3 transition hover:text-white">
                <Phone size={16} className="shrink-0 text-[#d94f70]" />
                +91 98765 43210
              </a>
              <a href="mailto:hello@icecreamworld.com" className="flex items-center gap-3 transition hover:text-white">
                <Mail size={16} className="shrink-0 text-[#d94f70]" />
                hello@icecreamworld.com
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-[#8f8c82] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Ice Cream World. All rights reserved.</p>
          <p>Made for the good bit at the end of the day.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
