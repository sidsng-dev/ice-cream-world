import {
  Heart,
  Leaf,
  ShieldCheck,
  Truck,
} from "lucide-react";

import FeatureCard from "./FeatureCard";

const features = [
  {
    icon: <Leaf size={28} />,
    title: "Fresh Ingredients",
    description:
      "We use carefully selected ingredients to create creamy, delicious flavours.",
  },
  {
    icon: <Heart size={28} />,
    title: "Made With Love",
    description:
      "Every scoop is crafted with attention to detail and a whole lot of passion.",
  },
  {
    icon: <ShieldCheck size={28} />,
    title: "Premium Quality",
    description:
      "From our kitchen to your cup, quality is something we never compromise on.",
  },
  {
    icon: <Truck size={28} />,
    title: "Quick Delivery",
    description:
      "Get your favourite treats delivered fresh and ready to enjoy.",
  },
];

const WhyChooseUs = () => {
  return (
    <section
      id="about"
      className="border-b border-[#f0d8df] bg-[#faeaef] px-5 py-20 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
            Made for happiness
          </p>

          <h2 className="display-font mt-2 text-4xl text-[#1d1d18] sm:text-5xl">
            The good stuff, by design
          </h2>

          <p className="mt-4 text-sm leading-6 text-gray-500 sm:text-base">
            We believe great ice cream is more than just a dessert.
            It's an experience worth sharing.
          </p>

        </div>

        {/* Feature Grid */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}

        </div>

      </div>
    </section>
  );
};

export default WhyChooseUs;