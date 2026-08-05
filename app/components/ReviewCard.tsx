import Image from "next/image";
import { Star } from "lucide-react";
import { reviews } from "../data/reviews";

export default function ReviewCard() {
  return (
    <section className="bg-[var(--background)] py-20">
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Header */}
        <div className="mb-14 text-center">
          <p className="font-semibold uppercase tracking-[0.3em] text-emerald-600">
            Client Testimonials
          </p>

          <h2 className="mt-4 text-4xl font-bold text-[var(--foreground)] md:text-5xl">
            What Our Clients Say
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">
            Our clients trust Stitch Craft for exceptional tailoring,
            premium craftsmanship, and outstanding customer service.
          </p>
        </div>

        {/* Review Cards */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              {/* Image */}
              <div className="relative h-64 w-full">
                <Image
                  src={review.image}
                  alt={review.name}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[var(--foreground)]">
                      {review.name}
                    </h3>

                    <p className="text-sm text-[var(--muted)]">
                      {review.role}
                    </p>
                  </div>

                  <div className="flex">
                    {Array.from({ length: review.rating }).map((_, index) => (
                      <Star
                        key={index}
                        size={18}
                        className="fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-6 italic leading-8 text-[var(--muted)]">
                  "{review.comment}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}