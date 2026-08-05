import {
  Ruler,
  User,
  Shirt,
  ArrowUpDown,
  MoveHorizontal,
  Footprints,
} from "lucide-react";

const measurements = [
  {
    id: 1,
    title: "Chest",
    description:
      "Measure around the fullest part of your chest while keeping the tape comfortably snug.",
    icon: Shirt,
  },
  {
    id: 2,
    title: "Waist",
    description:
      "Measure around your natural waistline without pulling the tape too tight.",
    icon: MoveHorizontal,
  },
  {
    id: 3,
    title: "Hip",
    description:
      "Wrap the measuring tape around the fullest part of your hips while standing naturally.",
    icon: User,
  },
  {
    id: 4,
    title: "Shoulder Width",
    description:
      "Measure from one shoulder edge to the other across your upper back.",
    icon: ArrowUpDown,
  },
  {
    id: 5,
    title: "Sleeve Length",
    description:
      "Measure from the top of your shoulder down to your wrist with your arm slightly bent.",
    icon: Ruler,
  },
  {
    id: 6,
    title: "Outseam Length",
    description:
      "Measure from your waist down to your ankle for trousers or long garments.",
    icon: Footprints,
  },
];

export default function MeasurementCard() {
  return (
    <section className="bg-[var(--background)] py-20">
      <div className="mx-auto max-w-7xl px-6">

        {/* Heading */}
        <div className="mb-14 text-center">
          <p className="font-semibold uppercase tracking-[0.3em] text-emerald-600">
            Measurement Guide
          </p>

          <h2 className="mt-4 text-4xl font-bold text-[var(--foreground)] md:text-5xl">
            Get the Perfect Fit
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">
            Accurate measurements help us create garments that fit you
            perfectly. Follow these simple guides before placing your
            custom order.
          </p>
        </div>

        {/* Cards */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {measurements.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.id}
                className="rounded-3xl border border-gray-200 bg-white p-8 shadow-lg transition duration-300 hover:-translate-y-2 hover:border-emerald-600 hover:shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-6 inline-flex rounded-full bg-emerald-100 p-4 text-emerald-600">
                  <Icon size={32} />
                </div>

                <h3 className="text-2xl font-bold text-[var(--foreground)]">
                  {item.title}
                </h3>

                <p className="mt-4 leading-7 text-[var(--muted)]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}