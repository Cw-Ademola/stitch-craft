import {
  Mail,
  Phone,
  MapPin,
  Clock,
} from "lucide-react";

export default function ContactPage() {
  return (
    <main className="bg-[var(--background)]">

      {/* Hero */}
      <section className="bg-emerald-700 py-24 text-white">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h1 className="text-5xl font-bold md:text-6xl">
            Contact Us
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-emerald-100">
            We'd love to hear from you. Whether you're booking an appointment,
            requesting a custom design, or simply have a question, we're here
            to help.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-12 lg:grid-cols-2">

          {/* Contact Information */}

          <div>
            <h2 className="text-4xl font-bold text-[var(--foreground)]">
              Get In Touch
            </h2>

            <p className="mt-6 leading-8 text-[var(--muted)]">
              Reach out through any of the channels below or send us a
              message using the contact form.
            </p>

            <div className="mt-10 space-y-8">

              <div className="flex items-start gap-4">
                <Mail className="text-emerald-600" size={28} />

                <div>
                  <h3 className="font-bold">Email</h3>
                  <p className="text-[var(--muted)]">
                    hello@stitchcraft.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Phone className="text-emerald-600" size={28} />

                <div>
                  <h3 className="font-bold">Phone</h3>
                  <p className="text-[var(--muted)]">
                    +234 800 000 0000
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin className="text-emerald-600" size={28} />

                <div>
                  <h3 className="font-bold">Location</h3>
                  <p className="text-[var(--muted)]">
                    Lagos, Nigeria
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="text-emerald-600" size={28} />

                <div>
                  <h3 className="font-bold">Business Hours</h3>
                  <p className="text-[var(--muted)]">
                    Monday – Saturday
                  </p>
                  <p className="text-[var(--muted)]">
                    9:00 AM – 6:00 PM
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Contact Form */}

          <div className="rounded-3xl bg-white p-8 shadow-xl">

            <form className="space-y-6">

              <div>
                <label className="mb-2 block font-medium">
                  Full Name
                </label>

                <input
                  type="text"
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium">
                  Subject
                </label>

                <input
                  type="text"
                  placeholder="Message subject"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium">
                  Message
                </label>

                <textarea
                  rows={6}
                  placeholder="Write your message..."
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-4 text-lg font-semibold text-white transition hover:bg-emerald-700"
              >
                Send Message
              </button>

            </form>

          </div>

        </div>
      </section>

    </main>
  );
}