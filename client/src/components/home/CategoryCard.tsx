import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface CategoryCardProps {
  name: string;
  icon: ReactNode;
  description: string;
  to: string;
}

const CategoryCard = ({
  name,
  icon,
  description,
  to,
}: CategoryCardProps) => {
  return (
    <Link to={to} className="group flex min-w-0 flex-col items-start border-r border-[#e6e1d5] px-4 py-5 text-left transition-colors last:border-r-0 hover:bg-[#f8f5ec] sm:px-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#dfd5c1] text-[#84364f] transition-colors group-hover:bg-[#faeaef]">
        {icon}
      </div>

      <h3 className="mt-4 text-sm font-bold text-[#1d1d18] sm:text-base">
        {name}
      </h3>

      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
    </Link>
  );
};

export default CategoryCard;