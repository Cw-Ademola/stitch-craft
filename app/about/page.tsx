import Image from "next/image";

export default function AboutPage() {
  return (
    <main className="bg-[var(--background)]">
      {/* Hero */}
      <section className="bg-emerald-700 py-24 text-white">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h1 className="text-5xl font-bold md:text-6xl">
            About Stitch Craft
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-emerald-100">
            Creating timeless fashion through expert craftsmanship,
            premium fabrics, and personalized tailoring.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative h-[500px] overflow-hidden rounded-3xl">
            <Image
              src="/images/about/tailor.jpg"
              alt="Tailor working"
              fill
              className="object-cover"
            />
          </div>

          <div>
            <p className="font-semibold uppercase tracking-[0.3em] text-emerald-600">
              Our Story
            </p>

            <h2 className="mt-4 text-4xl font-bold text-[var(--foreground)]">
              Fashion Tailored Around You
            </h2>

            <p className="mt-6 leading-8 text-[var(--muted)]">
              Stitch Craft was founded with one goal—to create garments
              that combine elegance, comfort, and individuality. Every
              design is carefully crafted to suit your personality,
              ensuring a perfect fit and exceptional finish.
            </p>

            <p className="mt-6 leading-8 text-[var(--muted)]">
              Whether it's a bespoke suit, luxury kaftan, wedding attire,
              or a custom design, our team is committed to delivering
              excellence in every stitch.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="text-3xl font-bold text-emerald-600">
              Our Mission
            </h3>

            <p className="mt-6 leading-8 text-[var(--muted)]">
              To provide premium tailoring services that blend creativity,
              craftsmanship, and customer satisfaction into every garment.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="text-3xl font-bold text-emerald-600">
              Our Vision
            </h3>

            <p className="mt-6 leading-8 text-[var(--muted)]">
              To become a trusted fashion brand recognized for quality,
              innovation, and timeless bespoke designs.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h2 className="text-4xl font-bold text-[var(--foreground)]">
            Why Choose Stitch Craft?
          </h2>

          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-white p-6 shadow-lg">
              <h3 className="text-xl font-bold text-emerald-600">
                Premium Fabrics
              </h3>

              <p className="mt-4 text-[var(--muted)]">
                Carefully selected materials for comfort and durability.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-lg">
              <h3 className="text-xl font-bold text-emerald-600">
                Expert Tailoring
              </h3>

              <p className="mt-4 text-[var(--muted)]">
                Skilled craftsmanship with attention to every detail.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-lg">
              <h3 className="text-xl font-bold text-emerald-600">
                Custom Fit
              </h3>

              <p className="mt-4 text-[var(--muted)]">
                Every garment is tailored specifically for you.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-lg">
              <h3 className="text-xl font-bold text-emerald-600">
                Timely Delivery
              </h3>

              <p className="mt-4 text-[var(--muted)]">
                Reliable production and delivery without compromising quality.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}