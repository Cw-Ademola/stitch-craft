import Image from "next/image";
import { gallery } from "../data/gallery";

export default function Gallery() {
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

        {/* Gallery Grid */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((item) => (
            <div
              key={item.id}
              className="group relative h-[420px] overflow-hidden rounded-3xl shadow-lg"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />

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
                  Premium craftsmanship with elegant tailoring and luxurious finishing.
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}