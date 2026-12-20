import CategoryCard from "./CategoryCard";

const categories = [
  {
    name: "Scoops",
    icon: "🍨",
    description: "Classic favourites",
  },
  {
    name: "Sundaes",
    icon: "🍧",
    description: "Loaded with toppings",
  },
  {
    name: "Milkshakes",
    icon: "🥤",
    description: "Thick & creamy",
  },
  {
    name: "Ice Cream Cakes",
    icon: "🍰",
    description: "Made for celebrations",
  },
  {
    name: "Waffles",
    icon: "🧇",
    description: "Warm & delicious",
  },
  {
    name: "Cones",
    icon: "🍦",
    description: "Crispy & creamy",
  },
];

const Categories = () => {
  return (
    <section
      id="categories"
      className="border-b border-[#e8e4da] bg-[#fbfaf7] px-5 py-16 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
              Something for everyone
            </p>
            <h2 className="display-font mt-2 text-4xl text-[#1d1d18] sm:text-5xl">
              Browse by craving
            </h2>
          </div>
          <p className="hidden max-w-sm text-sm leading-6 text-[#77746a] md:block">
            Classics, new favourites, and a few things made for sharing.
          </p>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <CategoryCard
              key={category.name}
              name={category.name}
              icon={category.icon}
              description={category.description}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default Categories;