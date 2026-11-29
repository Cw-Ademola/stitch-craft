import AppointmentForm from "../../components/AppointmentForm";

export default function AppointmentPage() {
  return (
    <main className="bg-[var(--background)]">
      {/* Hero Section */}
      <section className="bg-emerald-700 py-24 text-white">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h1 className="text-5xl font-bold md:text-6xl">
            Book an Appointment
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-emerald-100">
            Schedule a consultation with our expert tailors. Whether you need
            a bespoke suit, luxury kaftan, wedding attire, or a custom design,
            we're here to bring your vision to life.
          </p>
        </div>
      </section>

      {/* Appointment Form */}
      <AppointmentForm />

      {/* Why Book With Us */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-emerald-600">
                Personalized Consultation
              </h3>

              <p className="mt-4 text-[var(--muted)]">
                Meet with our designers to discuss your style, fabric
                preferences, and tailoring requirements.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-emerald-600">
                Precision Measurements
              </h3>

              <p className="mt-4 text-[var(--muted)]">
                We take accurate measurements to ensure every garment fits you
                comfortably and perfectly.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-emerald-600">
                Premium Craftsmanship
              </h3>

              <p className="mt-4 text-[var(--muted)]">
                Every piece is handcrafted with exceptional attention to detail
                using carefully selected premium fabrics.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}