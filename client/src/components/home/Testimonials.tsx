import TestimonialCard from "./TestimonialCard";

const testimonials = [
  {
    id: 1,
    name: "Priya Sharma",
    location: "Kolkata",
    review:
      "The strawberry ice cream was absolutely delicious. It tasted fresh and creamy, and the packaging was beautiful too!",
    rating: 5,
    avatar: "PS",
  },
  {
    id: 2,
    name: "Rahul Mehta",
    location: "New Town",
    review:
      "I ordered chocolate and cookies & cream. Both were amazing. Definitely ordering again this weekend.",
    rating: 5,
    avatar: "RM",
  },
  {
    id: 3,
    name: "Ananya Das",
    location: "Salt Lake",
    review:
      "Loved the flavours and the quick delivery. Ice Cream World has become our family's favourite dessert spot.",
    rating: 4,
    avatar: "AD",
  },
];

const Testimonials = () => {
  return (
    <section className="border-b border-[#e8e4da] bg-[#fbfaf7] px-5 py-20 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a33c55]">
            Sweet words
          </p>

          <h2 className="display-font mt-2 text-4xl text-[#1d1d18] sm:text-5xl">
            Notes from the neighbourhood
          </h2>

          <p className="mt-4 text-sm leading-6 text-gray-500 sm:text-base">
            Nothing makes us happier than seeing our customers
            enjoy every delicious scoop.
          </p>

        </div>

        {/* Testimonials */}
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <TestimonialCard
              key={testimonial.id}
              name={testimonial.name}
              location={testimonial.location}
              review={testimonial.review}
              rating={testimonial.rating}
              avatar={testimonial.avatar}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default Testimonials;