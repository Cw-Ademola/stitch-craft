import {
  Scissors,
  Shirt,
  Ruler,
  Sparkles,
  Palette,
  Truck,
} from "lucide-react";

export default function Services() {
  const services = [
    {
      title: "Bespoke Tailoring",
      description:
        "Expertly crafted suits, dresses, kaftans, and traditional wear tailored exclusively for you.",
      icon: <Scissors className="h-10 w-10 text-emerald-600" />,
    },
    {
      title: "Custom Fashion Design",
      description:
        "Transform your ideas into stunning outfits with our personalized design process.",
      icon: <Shirt className="h-10 w-10 text-emerald-600" />,
    },
    {
      title: "Body Measurement",
      description:
        "Accurate measurements ensure every outfit fits perfectly and comfortably.",
      icon: <Ruler className="h-10 w-10 text-emerald-600" />,
    },
    {
      title: "Luxury Finishing",
      description:
        "Every stitch, lining, and detail is completed with exceptional craftsmanship.",
      icon: <Sparkles className="h-10 w-10 text-emerald-600" />,
    },
    {
      title: "Fabric Consultation",
      description:
        "Choose from premium fabrics carefully selected for elegance and durability.",
      icon: <Palette className="h-10 w-10 text-emerald-600" />,
    },
    {
      title: "Fast Delivery",
      description:
        "Receive your custom-made outfit on schedule without compromising quality.",
      icon: <Truck className="h-10 w-10 text-emerald-600" />,
    },
  ];

  return (
    <section className="bg-[var(--background)] py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}

        <div className="mb-16 text-center">
          <p className="mb-3 font-semibold uppercase tracking-[0.3em] text-emerald-600">
            Our Services
          </p>

          <h2 className="text-4xl font-bold text-[var(--foreground)] md:text-5xl">
            Tailoring Excellence
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">
            From bespoke tailoring to luxury fashion design, Stitch Craft
            delivers premium craftsmanship with attention to every detail.
          </p>
        </div>

        {/* Service Cards */}

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.title}
              className="group rounded-3xl border border-gray-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-3 hover:border-emerald-600 hover:shadow-2xl"
            >
              <div className="mb-6 inline-flex rounded-2xl bg-emerald-100 p-4 transition group-hover:bg-emerald-600">
                <div className="group-hover:text-white">
                  {service.icon}
                </div>
              </div>

              <h3 className="mb-4 text-2xl font-semibold text-[var(--foreground)]">
                {service.title}
              </h3>

              <p className="leading-7 text-[var(--muted)]">
                {service.description}
              </p>

              <button className="mt-8 font-semibold text-emerald-600 transition hover:translate-x-2">
                Learn More →
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}