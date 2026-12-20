import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const SpecialOffer = () => {
  return (
    <section
      id="offers"
      className="overflow-hidden border-b border-[#e8e4da] bg-[#fbfaf7] px-5 py-20 sm:px-8 lg:px-10"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden bg-[#b84d63] px-6 py-12 sm:px-10 lg:px-16 lg:py-14">

        {/* Decorative circles */}
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-white/10" />

        <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-white/10" />

        <div className="relative grid items-center gap-10 lg:grid-cols-2">

          {/* Content */}
          <div className="text-center lg:text-left">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
              <Sparkles size={15} />
              Weekend Special
            </div>

            <h2 className="display-font text-4xl leading-tight text-white sm:text-6xl">
              Scoop More,
              <br />
              Save More!
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-pink-100 sm:text-base lg:mx-0">
              Treat yourself and your loved ones. Get 20% off
              when you order ₹499 or more this weekend.
            </p>

            <Link to="/menu" className="group mt-7 inline-flex items-center gap-2 bg-[#fff9f0] px-6 py-3.5 text-sm font-bold text-[#c64b70] transition duration-300 hover:-translate-y-1">
              Grab The Offer

              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

          </div>

          {/* Visual */}
          <div className="relative flex min-h-[230px] items-center justify-center">

            <div className="absolute h-52 w-52 rounded-full bg-white/15 sm:h-64 sm:w-64" />

            <div className="relative z-10 text-center">
              <img
                src="https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&q=85"
                alt="Fresh strawberries"
                className="mx-auto h-48 w-48 rounded-full object-cover sm:h-56 sm:w-56"
              />

              <div className="relative z-10 mx-auto -mt-5 w-fit bg-white px-6 py-3 shadow-xl">
                <span className="text-3xl font-black text-pink-600">
                  20%
                </span>

                <span className="ml-2 text-sm font-bold text-gray-700">
                  OFF
                </span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default SpecialOffer;