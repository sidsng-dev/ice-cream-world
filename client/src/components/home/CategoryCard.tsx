import type { ReactNode } from "react";

interface CategoryCardProps {
  name: string;
  icon: ReactNode;
  description: string;
}

const CategoryCard = ({
  name,
  icon,
  description,
}: CategoryCardProps) => {
  return (
    <button className="group flex min-w-0 flex-col items-start border-r border-[#e6e1d5] px-4 py-5 text-left transition-colors last:border-r-0 hover:bg-[#f8f5ec] sm:px-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#dfd5c1] text-2xl grayscale-[20%]">
        {icon}
      </div>

      <h3 className="mt-4 text-sm font-bold text-[#1d1d18] sm:text-base">
        {name}
      </h3>

      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
    </button>
  );
};

export default CategoryCard;