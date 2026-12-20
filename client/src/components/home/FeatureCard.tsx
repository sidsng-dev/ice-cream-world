import type { ReactNode } from "react";

interface FeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
}

const FeatureCard = ({
  icon,
  title,
  description,
}: FeatureCardProps) => {
  return (
    <div className="group border-r border-[#f0d8df] px-5 py-6 text-left sm:px-8">

      <div className="flex h-12 w-12 items-center justify-center border border-[#edcbd5] text-[#c64b70]">
        {icon}
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#1d1d18]">
        {title}
      </h3>

      <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-gray-500">
        {description}
      </p>

    </div>
  );
};

export default FeatureCard;