"use client";

import { useEffect, useState } from "react";

interface AppointmentFormData {
  fullName: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  message: string;
}

interface AvailabilityResponse {
  success: boolean;
  availableSlots?: string[];
  message?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const initialFormData: AppointmentFormData = {
  fullName: "",
  email: "",
  phone: "",
  service: "",
  date: "",
  time: "",
  message: "",
};

function getLocalDate(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function AppointmentForm() {
  const [formData, setFormData] =
    useState<AppointmentFormData>(initialFormData);

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");

  useEffect(() => {
    if (!formData.date || !formData.service || !API_URL) {
      setAvailableSlots([]);
      setAvailabilityError("");
      return;
    }

    const controller = new AbortController();

    const fetchAvailableSlots = async () => {
      setAvailabilityLoading(true);
      setAvailabilityError("");
      setAvailableSlots([]);

      try {
        const params = new URLSearchParams({
          date: formData.date,
          service: formData.service,
        });

        const response = await fetch(
          `${API_URL}/api/appointments/availability?${params.toString()}`,
          { signal: controller.signal }
        );

        const result: AvailabilityResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to retrieve available times."
          );
        }

        setAvailableSlots(result.availableSlots || []);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setAvailabilityError(
          error instanceof Error
            ? error.message
            : "Unable to retrieve available times."
        );
      } finally {
        if (!controller.signal.aborted) {
          setAvailabilityLoading(false);
        }
      }
    };

    fetchAvailableSlots();

    return () => controller.abort();
  }, [formData.date, formData.service]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "date" || name === "service" ? { time: "" } : {}),
    }));

    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      if (!API_URL) {
        throw new Error("The appointment service is not configured.");
      }

      const customerToken = localStorage.getItem("customerToken");

      if (!customerToken) {
        throw new Error(
          "Please log in to your customer account before booking an appointment."
        );
      }

      if (!availableSlots.includes(formData.time)) {
        throw new Error("Please select an available appointment time.");
      }

      // Nigeria uses UTC+1 (Africa/Lagos).
      // Explicitly interpret the selected appointment time as Lagos time.
        const appointmentDate = new Date(
        `${formData.date}T${formData.time}:00+01:00`
        );

      if (Number.isNaN(appointmentDate.getTime())) {
        throw new Error(
          "Please select a valid appointment date and time."
        );
      }

      const response = await fetch(
        `${API_URL}/api/appointments/my`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${customerToken}`,
          },
          body: JSON.stringify({
            name: formData.fullName.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            service: formData.service,
            appointmentDate: appointmentDate.toISOString(),
            message: formData.message.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to submit appointment."
        );
      }

      setSuccessMessage(
        result.message ||
          "Your appointment request was submitted successfully!"
      );

      setFormData(initialFormData);
      setAvailableSlots([]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

      if (formData.date && formData.service && API_URL) {
        const params = new URLSearchParams({
          date: formData.date,
          service: formData.service,
        });

        try {
          const response = await fetch(
            `${API_URL}/api/appointments/availability?${params.toString()}`
          );

          const result: AvailabilityResponse = await response.json();

          if (response.ok) {
            setAvailableSlots(result.availableSlots || []);
          }
        } catch {
          // Keep the original booking error visible.
        }
      }
    } finally {
      setLoading(false);
    }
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

        {successMessage && (
          <div className="mb-6 rounded-xl border border-green-300 bg-green-50 p-4 text-green-800">
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block font-medium">Full Name</label>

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
            <label className="mb-2 block font-medium">Service</label>

            <select
              name="service"
              value={formData.service}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
              required
            >
              <option value="">Select a Service</option>
              <option value="Bespoke Suit">Bespoke Suit</option>
              <option value="Kaftan Attire">Kaftan Attire</option>
              <option value="Wedding Attire">Wedding Attire</option>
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
                min={getLocalDate()}
                value={formData.date}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Available Appointment Times
              </label>

              <select
                name="time"
                value={formData.time}
                onChange={handleChange}
                disabled={
                  !formData.date ||
                  !formData.service ||
                  availabilityLoading ||
                  availableSlots.length === 0
                }
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600 disabled:cursor-not-allowed disabled:bg-gray-100"
                required
              >
                <option value="">
                  {!formData.date || !formData.service
                    ? "Select a date and service first"
                    : availabilityLoading
                    ? "Loading available times..."
                    : availableSlots.length === 0
                    ? "No available times"
                    : "Select an available time"}
                </option>

                {availableSlots.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>

              {availabilityLoading && (
                <p className="mt-2 text-sm text-gray-500">
                  Checking available appointment times...
                </p>
              )}

              {availabilityError && (
                <p className="mt-2 text-sm text-red-600">
                  {availabilityError}
                </p>
              )}

              {!availabilityLoading &&
                !availabilityError &&
                formData.date &&
                formData.service &&
                availableSlots.length === 0 && (
                  <p className="mt-2 text-sm text-red-600">
                    No appointment times are available for this date.
                  </p>
                )}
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
              placeholder="Tell us about your preferred style, fabric, or special requests..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600"
            />
          </div>

          <button
            type="submit"
            disabled={
              loading ||
              availabilityLoading ||
              !formData.time ||
              !availableSlots.includes(formData.time)
            }
            className="w-full rounded-xl bg-emerald-600 py-4 text-lg font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Book Appointment"}
          </button>
        </form>
      </div>
    </section>
  );
}
