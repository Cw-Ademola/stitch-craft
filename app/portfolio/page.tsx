import Gallery from "../components/Gallery";
import ReviewCard from "../components/ReviewCard";
import Link from "next/link";

export default function PortfolioPage() {
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)]">
      {/* Hero */}
      <section className="bg-emerald-700 py-24 text-white">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h1 className="text-5xl font-bold md:text-6xl">
            Our Portfolio
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-emerald-100">
            Explore our collection of bespoke suits, luxury kaftans,
            traditional attire, wedding outfits, and custom fashion pieces
            crafted with precision and elegance.
          </p>
        </div>
      </section>

      {/* Portfolio Gallery */}
      <Gallery />

      {/* Our Craftsmanship */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h2 className="text-4xl font-bold">
            Crafted With Excellence
          </h2>

          <p className="mx-auto mt-6 max-w-3xl leading-8 text-[var(--muted)]">
            Every garment showcased in our portfolio reflects our dedication
            to quality tailoring, premium fabrics, and attention to detail.
            From consultation to the final stitch, every design is created
            to match each client's unique style and personality.
          </p>
        </div>
      </section>

      {/* Client Reviews */}
      <ReviewCard />

      {/* Call To Action */}
      <section className="bg-emerald-700 py-20 text-white">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="text-4xl font-bold">
            Ready For Your Own Custom Design?
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-emerald-100">
            Let Stitch Craft transform your ideas into a perfectly tailored
            masterpiece. Book a consultation or place a custom order today.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-6">
            <Link
              href="/appointment"
              className="rounded-xl bg-white px-8 py-4 font-semibold text-emerald-700 transition hover:bg-gray-100"
            >
              Book Appointment
            </Link>

            <Link
              href="/custom-order"
              className="rounded-xl border-2 border-white px-8 py-4 font-semibold transition hover:bg-white hover:text-emerald-700"
            >
              Custom Order
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}