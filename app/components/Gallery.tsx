"use client";

import { useEffect, useState } from "react";

interface PortfolioItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  images: string[];
  featured: boolean;
  isPublished: boolean;
}

interface PortfolioResponse {
  success: boolean;
  count?: number;
  data: PortfolioItem[];
  message?: string;
}

export default function Gallery() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

        const response = await fetch(`${apiUrl}/api/portfolio`);

        const result: PortfolioResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load portfolio."
          );
        }

        setPortfolio(result.data || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading the portfolio."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolio();
  }, []);

  return (
    <section className="bg-[var(--background)] py-20">
      <div className="mx-auto max-w-7xl px-6">

        {/* Section Header */}
        <div className="mb-14 text-center">
          <p className="font-semibold uppercase tracking-[0.3em] text-emerald-600">
            Our Portfolio
          </p>

          <h2 className="mt-4 text-4xl font-bold text-[var(--foreground)] md:text-5xl">
            Crafted With Passion
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">
            Every outfit we create reflects exceptional craftsmanship,
            premium fabrics, and attention to detail. Browse through our
            latest tailoring masterpieces.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-16 text-center text-[var(--muted)]">
            Loading our latest designs...
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-6 text-center text-red-700">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && portfolio.length === 0 && (
          <div className="py-16 text-center">
            <h3 className="text-2xl font-semibold">
              Our portfolio is coming soon.
            </h3>

            <p className="mt-3 text-[var(--muted)]">
              We're preparing beautiful designs to showcase here.
            </p>
          </div>
        )}

        {/* Gallery Grid */}
        {!loading && !error && portfolio.length > 0 && (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((item) => (
              <div
                key={item._id}
                className="group relative h-[420px] overflow-hidden rounded-3xl shadow-lg"
              >
                {item.images?.[0] && (
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                )}

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                {/* Content */}
                <div className="absolute bottom-0 left-0 w-full translate-y-8 p-6 text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                    {item.category}
                  </span>

                  <h3 className="mt-4 text-2xl font-bold">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-200">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}
