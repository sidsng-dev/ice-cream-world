import { Link } from "react-router-dom";
import { ArrowRight, Clock3, MapPin } from "lucide-react";

const About = () => {
  return (
    <div className="bg-[#fbfaf7]">
      <section className="border-b border-[#e8e4da] bg-[#f4efe3] px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-[1180px] items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="py-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
              A little about us
            </p>
            <h1 className="display-font mt-4 text-5xl leading-[1.05] text-[#1d1d18] sm:text-6xl">
              A good scoop makes an ordinary day.
            </h1>
            <p className="mt-6 max-w-lg text-[15px] leading-7 text-[#68665d]">
              We make small-batch ice cream in Kolkata, with seasonal fruit,
              proper chocolate, and familiar flavours worth coming back for.
            </p>
            <Link
              to="/menu"
              className="group mt-8 inline-flex items-center gap-3 border-b border-[#1d1d18] pb-2 text-sm font-bold"
            >
              Come find your flavour
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
          <div className="relative min-h-[350px] overflow-hidden sm:min-h-[480px]">
            <img
              src="https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=1200&q=85"
              alt="A freshly scooped ice cream cone"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span className="absolute bottom-5 left-5 bg-[#fbfaf7] px-4 py-3 text-xs font-semibold tracking-wide text-[#5d5b53]">
              Made in Kolkata, for the long way home.
            </span>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-[1000px] gap-8 md:grid-cols-[0.7fr_1.3fr]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
            The way we make it
          </p>
          <div>
            <h2 className="display-font text-4xl leading-tight text-[#1d1d18] sm:text-5xl">
              Nothing fussy. Just really good ice cream.
            </h2>
            <p className="mt-6 text-[15px] leading-7 text-[#68665d]">
              We make our flavours in small batches, so we can take our time
              with the details: ripe fruit, proper chocolate, and a creamy base
              that lets each ingredient taste like itself. The menu changes
              with the seasons, but a few familiar favourites are always close
              by.
            </p>
            <div className="mt-10 grid gap-6 border-t border-[#e8e4da] pt-6 sm:grid-cols-3">
              <div>
                <p className="display-font text-3xl text-[#1d1d18]">01</p>
                <p className="mt-2 text-sm font-semibold">Small batches</p>
                <p className="mt-1 text-xs leading-5 text-[#77746a]">
                  Churned fresh, never rushed.
                </p>
              </div>
              <div>
                <p className="display-font text-3xl text-[#1d1d18]">02</p>
                <p className="mt-2 text-sm font-semibold">Seasonal fruit</p>
                <p className="mt-1 text-xs leading-5 text-[#77746a]">
                  Flavours that follow the market.
                </p>
              </div>
              <div>
                <p className="display-font text-3xl text-[#1d1d18]">03</p>
                <p className="mt-2 text-sm font-semibold">Made to share</p>
                <p className="mt-1 text-xs leading-5 text-[#77746a]">
                  Or very happily kept to yourself.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#f0d8df] bg-[#faeaef] px-5 py-14 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-[1000px] flex-col justify-between gap-8 sm:flex-row">
          <div className="flex items-start gap-4">
            <MapPin className="mt-1 text-[#c64b70]" size={20} />
            <div>
              <h2 className="font-bold text-[#1d1d18]">Come say hello</h2>
              <p className="mt-2 text-sm leading-6 text-[#68665d]">
                Salt Lake, Kolkata
                <br />
                West Bengal, India
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Clock3 className="mt-1 text-[#c64b70]" size={20} />
            <div>
              <h2 className="font-bold text-[#1d1d18]">Scooping hours</h2>
              <p className="mt-2 text-sm leading-6 text-[#68665d]">
                Every day, 12 noon – 10 pm
                <br />
                Delivery around Salt Lake & New Town
              </p>
            </div>
          </div>
          <Link
            to="/menu"
            className="h-fit border-b border-[#1d1d18] pb-2 text-sm font-bold"
          >
            View the menu <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default About;
