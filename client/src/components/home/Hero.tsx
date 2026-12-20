import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[#e8e4da] bg-[#f4efe3]"
    >
      <div className="relative mx-auto grid min-h-[620px] max-w-[1280px] items-stretch px-5 sm:px-8 lg:grid-cols-[0.88fr_1.12fr] lg:px-10">
        <div className="flex flex-col justify-center py-16 lg:pr-14 lg:py-20">
          <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#a33c55]">
            <span className="h-px w-9 bg-[#a33c55]" />
            The neighbourhood scoop shop
          </p>

          <h1 className="display-font max-w-xl text-[52px] leading-[0.98] text-[#1d1d18] sm:text-[68px] lg:text-[78px]">
            Made for slow, happy afternoons.
          </h1>

          <p className="mt-7 max-w-md text-[16px] leading-7 text-[#68665d]">
            Small-batch ice cream with seasonal fruit, honest ingredients,
            and just enough indulgence.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Link
              to="/menu"
              className="group inline-flex items-center gap-3 border-b border-[#1d1d18] pb-2 text-sm font-bold text-[#1d1d18]"
            >
              Explore flavours
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/build"
              className="group inline-flex items-center gap-3 border-b border-[#c64b70] pb-2 text-sm font-bold text-[#84364f]"
            >
              Build a box
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <span className="text-xs text-[#8a8679]">Kolkata delivery · 4–6 pm</span>
          </div>
        </div>
        <div className="relative min-h-[430px] lg:min-h-full">
          <img
            src="https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1200&q=85"
            alt="Ice cream served in a glass"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute bottom-5 left-5 max-w-[210px] bg-[#fbfaf7] p-5 sm:bottom-8 sm:left-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a33c55]">Flavour of the week</p>
            <p className="display-font mt-1 text-[22px]">Strawberry & cream</p>
            <p className="mt-2 text-xs text-[#68665d]">Fresh berries · ₹110</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;