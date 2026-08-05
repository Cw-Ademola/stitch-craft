"use client";

import { useState } from "react";

export default function AppointmentForm() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    service: "",
    date: "",
    time: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    console.log(formData);

    alert("Appointment request submitted successfully!");

    setFormData({
      fullName: "",
      email: "",
      phone: "",
      service: "",
      date: "",
      time: "",
      message: "",
    });
  };

  return (
    <section className="bg-[var(--background)] py-20">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-10 shadow-xl dark:bg-zinc-900">

        <div className="mb-10 text-center">
          <h2 className="text-4xl font-bold text-[var(--foreground)]">
            Book an Appointment
          </h2>

          <p className="mt-3 text-[var(--muted)]">
            Schedule a consultation with Stitch Craft and let's create
            something tailored just for you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label className="mb-2 block font-medium">
              Full Name
            </label>

            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
              required
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            <div>
              <label className="mb-2 block font-medium">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+234..."
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
                required
              />
            </div>

          </div>

          <div>
            <label className="mb-2 block font-medium">
              Service
            </label>

            <select
              name="service"
              value={formData.service}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
              required
            >
              <option value="">Select a Service</option>
              <option value="Bespoke Suit">Bespoke Suit</option>
              <option value="Luxury Kaftan">Luxury Kaftan</option>
              <option value="Wedding Outfit">Wedding Outfit</option>
              <option value="Corporate Wear">Corporate Wear</option>
              <option value="Traditional Wear">Traditional Wear</option>
              <option value="Custom Design">Custom Design</option>
            </select>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            <div>
              <label className="mb-2 block font-medium">
                Preferred Date
              </label>

              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Preferred Time
              </label>

              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
                required
              />
            </div>

          </div>

          <div>
            <label className="mb-2 block font-medium">
              Additional Details
            </label>

            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={5}
              placeholder="Tell us about your preferred style, fabric, measurements, or any special requests..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 py-4 text-lg font-semibold text-white transition hover:bg-emerald-700"
          >
            Book Appointment
          </button>

        </form>
      </div>
    </section>
  );
}