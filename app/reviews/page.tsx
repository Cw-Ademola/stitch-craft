import ReviewCard from "../components/ReviewCard";
import Link from "next/link";

export default function ReviewsPage() {
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)]">
      {/* Hero */}
      <section className="bg-emerald-700 py-24 text-white">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h1 className="text-5xl font-bold md:text-6xl">
            Client Reviews
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-emerald-100">
            Discover what our clients have to say about their experience with
            Stitch Craft. Every review reflects our commitment to quality,
            craftsmanship, and exceptional customer service.
          </p>
        </div>
      </section>

      {/* Reviews */}
      <ReviewCard />

      {/* Statistics */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-8 md:grid-cols-4">

            <div className="rounded-3xl bg-white p-8 text-center shadow-lg">
              <h2 className="text-4xl font-bold text-emerald-600">500+</h2>
              <p className="mt-3 text-[var(--muted)]">
                Happy Clients
              </p>
            </div>

            <div className="rounded-3xl bg-white p-8 text-center shadow-lg">
              <h2 className="text-4xl font-bold text-emerald-600">4.9★</h2>
              <p className="mt-3 text-[var(--muted)]">
                Average Rating
              </p>
            </div>

            <div className="rounded-3xl bg-white p-8 text-center shadow-lg">
              <h2 className="text-4xl font-bold text-emerald-600">98%</h2>
              <p className="mt-3 text-[var(--muted)]">
                Customer Satisfaction
              </p>
            </div>

            <div className="rounded-3xl bg-white p-8 text-center shadow-lg">
              <h2 className="text-4xl font-bold text-emerald-600">8+</h2>
              <p className="mt-3 text-[var(--muted)]">
                Years Experience
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-emerald-700 py-20 text-white">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="text-4xl font-bold">
            Ready To Experience Stitch Craft?
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-emerald-100">
            Join hundreds of satisfied clients and let us create a garment
            tailored perfectly for you.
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
              Place Custom Order
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}