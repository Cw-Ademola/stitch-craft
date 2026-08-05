import CollectionCard from "../components/CollectionCard";

export default function CollectionsPage() {
  return (
    <main className="bg-[var(--background)]">
      {/* Hero */}
      <section className="bg-[var(--primary)] py-24 text-center text-white">
        <div className="mx-auto max-w-4xl px-6">
          <p className="mb-3 uppercase tracking-[0.3em] text-emerald-200">
            Our Collections
          </p>

          <h1 className="text-5xl font-bold">
            Discover Timeless Fashion
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-emerald-100">
            Explore our carefully crafted collections, from bespoke suits
            and luxury kaftans to elegant dresses and traditional wear.
            Every design reflects quality, style, and craftsmanship.
          </p>
        </div>
      </section>

      {/* Collections */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <CollectionCard />
      </section>
    </main>
  );
}