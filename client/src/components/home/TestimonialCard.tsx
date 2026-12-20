import { Star } from "lucide-react";

interface TestimonialCardProps {
  name: string;
  location: string;
  review: string;
  rating: number;
  avatar: string;
}

const TestimonialCard = ({
  name,
  location,
  review,
  rating,
  avatar,
}: TestimonialCardProps) => {
  return (
    <article className="border-t border-[#dcd7cb] pt-6">
      
      {/* Rating */}
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            size={16}
            className={
              index < rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-200"
            }
          />
        ))}
      </div>

      {/* Review */}
      <p className="mt-5 text-sm leading-7 text-gray-600">
        "{review}"
      </p>

      {/* Customer */}
      <div className="mt-6 flex items-center gap-3 border-t border-gray-100 pt-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#faeaef] text-xs font-bold tracking-wide text-[#84364f]">
          {avatar}
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#1d1d18]">
            {name}
          </h3>

          <p className="text-xs text-gray-500">
            {location}
          </p>
        </div>
      </div>

    </article>
  );
};

export default TestimonialCard;