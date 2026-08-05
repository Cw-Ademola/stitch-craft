import Image from "next/image";
import Link from "next/link";
import { collections } from "../data/collections";

export default function CollectionCard() {
  return (
    <section>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection) => (
          <div
            key={collection.id}
            className="group overflow-hidden rounded-3xl bg-white shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
          >
            {/* Image */}
            <div className="relative h-80 overflow-hidden">
              <Image
                src={collection.image}
                alt={collection.title}
                fill
                className="object-contain transition-transform duration-500 group-hover:scale-110"
              />
            </div>

            {/* Content */}
            <div className="p-6">
              <h3 className="text-2xl font-bold text-[var(--foreground)]">
                {collection.title}
              </h3>

              <p className="mt-4 leading-7 text-[var(--muted)]">
                {collection.description}
              </p>

              <Link
                href={`/collections/${collection.slug}`}
                className="mt-6 inline-block rounded-lg bg-[var(--primary)] px-6 py-3 font-semibold text-white transition duration-300 hover:opacity-90"
              >
                View Collection
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}