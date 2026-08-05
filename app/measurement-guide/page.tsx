import MeasurementCard from "../components/MeasurementCard";
import FAQ from "../components/FAQS";

export default function MeasurementGuidePage() {
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)]">
      {/* Hero */}
      <section className="bg-emerald-700 py-24 text-center text-white">
        <div className="mx-auto max-w-4xl px-6">
          <h1 className="text-5xl font-bold">Measurement Guide</h1>

          <p className="mt-6 text-lg leading-8">
            Follow our step-by-step guide to take accurate body measurements
            for the perfect custom fit.
          </p>
        </div>
      </section>

      {/* Measurement Cards */}
      <MeasurementCard />

      {/* Tips */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="mb-8 text-3xl font-bold">
          Tips for Accurate Measurements
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border p-6">
            <h3 className="font-semibold">Wear Fitted Clothing</h3>
            <p className="mt-2 text-gray-600">
              Avoid bulky clothing while measuring.
            </p>
          </div>

          <div className="rounded-xl border p-6">
            <h3 className="font-semibold">Stand Naturally</h3>
            <p className="mt-2 text-gray-600">
              Relax your body and maintain a normal posture.
            </p>
          </div>

          <div className="rounded-xl border p-6">
            <h3 className="font-semibold">Use a Soft Tape Measure</h3>
            <p className="mt-2 text-gray-600">
              Keep the tape snug without pulling it too tight.
            </p>
          </div>

          <div className="rounded-xl border p-6">
            <h3 className="font-semibold">Ask for Assistance</h3>
            <p className="mt-2 text-gray-600">
              Having another person measure you improves accuracy.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FAQ />
    </main>
  );
}