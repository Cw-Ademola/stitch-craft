"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

interface Appointment {
  _id: string;
  service: string;
  appointmentDate: string;
  status: string;
  message?: string;
}

interface CustomOrder {
  _id: string;
  service: string;
  description?: string;
  status: string;
  createdAt: string;
  preferredDeliveryDate?: string;
}

interface Measurement {
  _id: string;
  measurements: Record<string, unknown>;
  createdAt?: string;
  notes?: string;
}

interface Activity {
  id: string;
  title: string;
  description: string;
  status: string;
  date: string;
  type: "appointment" | "order";
}

const quickActions = [
  {
    title: "Place a Custom Order",
    description: "Bring your fashion ideas to life with a custom design.",
    href: "/custom-order",
    icon: "✂",
  },
  {
    title: "Book an Appointment",
    description: "Schedule a consultation with our fashion team.",
    href: "/customer/appointment",
    icon: "▦",
  },
  {
    title: "Add Measurements",
    description: "Save your body measurements for future orders.",
    href: "/my-measurements",
    icon: "📏",
  },
];

function formatDate(date: string) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status?.toLowerCase() || "pending";

  const colors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-green-100 text-green-800",
    reviewed: "bg-blue-100 text-blue-800",
    quoted: "bg-purple-100 text-purple-800",
    approved: "bg-green-100 text-green-800",
    in_progress: "bg-indigo-100 text-indigo-800",
    completed: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        colors[normalized] || "bg-gray-100 text-gray-700"
      }`}
    >
      {normalized.replace(/_/g, " ")}
    </span>
  );
}

export default function CustomerDashboardPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    const token = localStorage.getItem("customerToken");

    if (!token) {
      setErrorMessage("Please log in to view your dashboard.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    try {
      const [
        appointmentResponse,
        orderResponse,
        measurementResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/api/appointments/my`, { headers }),
        fetch(`${API_URL}/api/custom-orders/my`, { headers }),
        fetch(`${API_URL}/api/measurements/my`, { headers }),
      ]);

      const [
        appointmentResult,
        orderResult,
        measurementResult,
      ] = await Promise.all([
        appointmentResponse.json(),
        orderResponse.json(),
        measurementResponse.json(),
      ]);

      const responses = [
        appointmentResponse,
        orderResponse,
        measurementResponse,
      ];

      if (
        responses.some(
          (response) =>
            response.status === 401 || response.status === 403
        )
      ) {
        throw new Error(
          "Your login session may have expired. Please log in again."
        );
      }

      if (!appointmentResponse.ok) {
        throw new Error(
          appointmentResult.message || "Unable to load appointments."
        );
      }

      if (!orderResponse.ok) {
        throw new Error(
          orderResult.message || "Unable to load custom orders."
        );
      }

      if (!measurementResponse.ok) {
        throw new Error(
          measurementResult.message || "Unable to load measurements."
        );
      }

      setAppointments(
        Array.isArray(appointmentResult.data)
          ? appointmentResult.data
          : []
      );

      setOrders(
        Array.isArray(orderResult.data)
          ? orderResult.data
          : []
      );

      setMeasurements(
        Array.isArray(measurementResult.data)
          ? measurementResult.data
          : []
      );
    } catch (error) {
      console.error("Dashboard loading error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to load your dashboard."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const activities: Activity[] = [
    ...appointments.map((appointment) => ({
      id: appointment._id,
      title: appointment.service || "Appointment",
      description: "Appointment scheduled",
      status: appointment.status,
      date: appointment.appointmentDate,
      type: "appointment" as const,
    })),

    ...orders.map((order) => ({
      id: order._id,
      title: order.service || "Custom Order",
      description: order.description || "Custom order submitted",
      status: order.status,
      date: order.createdAt,
      type: "order" as const,
    })),
  ].sort(
    (a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <main className="min-h-screen bg-[#f8f7f0] text-gray-900">
      {/* TOP NAVIGATION */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-5 sm:px-8">
        <div>
          <Link
            href="/"
            className="text-xl font-bold text-[#064e3b] lg:hidden"
          >
            Stitch Craft
          </Link>

          <p className="hidden text-sm text-gray-500 lg:block">
            Customer Portal / Dashboard
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="hidden text-sm font-medium text-gray-600 hover:text-[#064e3b] sm:block"
          >
            Visit Website
          </Link>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#064e3b] font-bold text-white">
            C
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        {/* WELCOME */}
        <section className="rounded-2xl bg-[#064e3b] p-6 text-white sm:p-9">
          <p className="text-sm font-medium text-emerald-200">
            YOUR PERSONAL FASHION SPACE
          </p>

          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
            Welcome to your dashboard!
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-100 sm:text-base">
            Manage your measurements, keep track of your orders, book
            appointments and stay connected with Stitch Craft.
          </p>

          <Link
            href="/custom-order"
            className="mt-6 inline-flex rounded-lg bg-[#f5ead0] px-6 py-3 text-sm font-bold text-[#064e3b] transition hover:bg-white"
          >
            Start a Custom Order
          </Link>
        </section>

        {/* OVERVIEW */}
        <section className="mt-9">
          <div className="mb-5">
            <h2 className="text-xl font-bold">Your Overview</h2>
            <p className="mt-1 text-sm text-gray-500">
              A quick look at your activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {/* TOTAL ORDERS */}
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Total Orders
                </p>
                <span className="text-2xl">🛍</span>
              </div>

              <p className="mt-4 text-3xl font-bold">
                {isLoading ? "..." : orders.length}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                All your custom orders
              </p>
            </div>

            {/* APPOINTMENTS */}
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Appointments
                </p>
                <span className="text-2xl">▦</span>
              </div>

              <p className="mt-4 text-3xl font-bold">
                {isLoading ? "..." : appointments.length}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Your scheduled appointments
              </p>
            </div>

            {/* SAVED MEASUREMENTS */}
            <Link
              href="/my-measurements"
              className="rounded-xl border border-gray-200 bg-white p-6 transition hover:border-emerald-700 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Saved Measurements
                </p>
                <span className="text-2xl">📏</span>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#064e3b]">
                {isLoading ? "..." : measurements.length}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {measurements.length === 1
                  ? "Saved measurement record"
                  : "Saved measurement records"}
              </p>

              <p className="mt-3 text-sm font-semibold text-[#064e3b]">
                View Measurements →
              </p>
            </Link>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {errorMessage}

              <button
                type="button"
                onClick={loadDashboard}
                className="ml-2 font-bold underline"
              >
                Try again
              </button>
            </div>
          )}
        </section>

        {/* QUICK ACTIONS */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold">Quick Actions</h2>
            <p className="mt-1 text-sm text-gray-500">
              What would you like to do today?
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                href={action.href}
                className="group rounded-xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-700 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl text-[#064e3b]">
                  {action.icon}
                </span>

                <h3 className="mt-5 font-bold transition group-hover:text-[#064e3b]">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {action.description}
                </p>

                <p className="mt-5 text-sm font-semibold text-[#064e3b]">
                  Get started →
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* RECENT ACTIVITY */}
        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Recent Activity</h2>
              <p className="mt-1 text-sm text-gray-500">
                Your latest orders and appointments.
              </p>
            </div>

            <button
              type="button"
              onClick={loadDashboard}
              disabled={isLoading}
              className="text-sm font-semibold text-[#064e3b] hover:underline disabled:opacity-50"
            >
              {isLoading ? "Loading..." : "Refresh"}
            </button>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            {isLoading ? (
              <div className="py-10 text-center text-sm text-gray-500">
                Loading your recent activity...
              </div>
            ) : activities.length === 0 ? (
              <div className="px-2 py-12 text-center">
                <span className="text-4xl">🧵</span>

                <h3 className="mt-4 font-bold">Nothing here yet</h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                  Once you place an order or book an appointment, your
                  recent activity will appear here.
                </p>

                <Link
                  href="/custom-order"
                  className="mt-5 inline-flex rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
                >
                  Explore Custom Orders
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {activities.slice(0, 10).map((activity) => (
                  <div
                    key={`${activity.type}-${activity.id}`}
                    className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                        {activity.type === "appointment" ? "▦" : "🛍"}
                      </span>

                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {activity.title}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {activity.description}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {activity.type === "appointment"
                            ? "Appointment date"
                            : "Order submitted"}:{" "}
                          {formatDate(activity.date)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pl-14 sm:pl-0">
                      <StatusBadge status={activity.status} />

                      <Link
                        href={
                          activity.type === "appointment"
                            ? "/customer/appointment"
                            : "/customer/orders"
                        }
                        className="text-sm font-semibold text-[#064e3b] hover:underline"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-12 border-t border-gray-200 py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Stitch Craft. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
