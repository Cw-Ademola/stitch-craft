"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type OrderStatus =
  | "pending"
  | "reviewed"
  | "quoted"
  | "approved"
  | "in_progress"
  | "completed"
  | "cancelled";

interface Order {
  _id: string;
  customerName: string;
  email: string;
  phone: string;
  service: string;
  description: string;
  occasion?: string;
  fit?: string;
  fabricPreference?: string;
  color?: string;
  budget?: string;
  preferredDeliveryDate?: string;
  measurements?: Record<string, number>;
  designPreferences?: {
    collar?: string;
    sleeveStyle?: string;
    pocketStyle?: string;
    embroidery?: string;
  };
  referenceImages?: string[];
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

const filters = [
  { label: "All Orders", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Reviewed", value: "reviewed" },
  { label: "Quoted", value: "quoted" },
  { label: "Approved", value: "approved" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

const statusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  reviewed: "Reviewed",
  quoted: "Quoted",
  approved: "Approved",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  reviewed: "bg-blue-100 text-blue-800",
  quoted: "bg-purple-100 text-purple-800",
  approved: "bg-emerald-100 text-emerald-800",
  in_progress: "bg-indigo-100 text-indigo-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const formatDate = (date?: string) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatLabel = (value: string) =>
  value
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");
  const [authenticated, setAuthenticated] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("customerToken");

      if (!token) {
        setAuthenticated(false);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/custom-orders/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("customerToken");
            setAuthenticated(false);
            throw new Error("Your session has expired. Please log in again.");
          }

          throw new Error(data.message || "Unable to retrieve your orders.");
        }

        setOrders(Array.isArray(data.data) ? data.data : []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const handleViewOrder = async (orderId: string) => {
    const token = localStorage.getItem("customerToken");

    if (!token) {
      setAuthenticated(false);
      return;
    }

    setDetailsLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/custom-orders/my/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("customerToken");
          setAuthenticated(false);
        }

        throw new Error(data.message || "Unable to retrieve order details.");
      }

      setSelectedOrder(data.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve order details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const filteredOrders =
    activeFilter === "all"
      ? orders
      : orders.filter((order) => order.status === activeFilter);

  const totalOrders = orders.length;
  const activeOrders = orders.filter(
    (order) =>
      ["pending", "reviewed", "quoted", "approved", "in_progress"].includes(
        order.status
      )
  ).length;
  const completedOrders = orders.filter(
    (order) => order.status === "completed"
  ).length;

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f7f0]">
        <p className="font-medium text-[#064e3b]">
          Loading your orders...
        </p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f7f0] px-5">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <span className="text-5xl">🛍</span>

          <h1 className="mt-5 text-2xl font-bold text-[#064e3b]">
            Sign in required
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Please sign in to view and track your custom orders.
          </p>

          <Link
            href="/customer/login"
            className="mt-6 inline-flex rounded-lg bg-[#064e3b] px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            Go to Login
          </Link>

          <div>
            <Link
              href="/customer/dashboard"
              className="mt-5 inline-block text-sm text-gray-500 hover:text-[#064e3b]"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f0] text-gray-900">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/customer/dashboard"
            className="text-sm font-medium text-[#064e3b] hover:underline"
          >
            ← Back to Dashboard
          </Link>

          <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-bold text-[#064e3b]">
                My Orders
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                View and track all your custom fashion orders.
              </p>
            </div>

            <Link
              href="/custom-order"
              className="inline-flex items-center justify-center rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
            >
              + Place New Order
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Total Orders",
              value: totalOrders,
              icon: "🛍",
            },
            {
              title: "Active Orders",
              value: activeOrders,
              icon: "🧵",
            },
            {
              title: "Completed Orders",
              value: completedOrders,
              icon: "✓",
            },
          ].map((stat) => (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>
                <span className="text-2xl">{stat.icon}</span>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#064e3b]">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-center justify-between gap-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <button
              onClick={() => setError("")}
              className="font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Filters */}
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-bold">
            Order History
          </h2>

          <div className="flex gap-2 overflow-x-auto pb-3">
            {filters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeFilter === filter.value
                    ? "bg-[#064e3b] text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-[#064e3b] hover:text-[#064e3b]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </section>

        {/* Orders */}
        <section className="mt-5 space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center">
              <span className="text-5xl">🧵</span>

              <h3 className="mt-5 text-lg font-bold">
                {orders.length === 0
                  ? "You haven't placed an order yet"
                  : "No orders found"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                {orders.length === 0
                  ? "Your custom orders will appear here once you submit your first design request."
                  : "There are no orders under this status filter."}
              </p>

              {orders.length === 0 && (
                <Link
                  href="/custom-order"
                  className="mt-6 inline-flex rounded-lg bg-[#064e3b] px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
                >
                  Create Your First Order
                </Link>
              )}
            </div>
          ) : (
            filteredOrders.map((order) => (
              <article
                key={order._id}
                className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                      Order submitted {formatDate(order.createdAt)}
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-[#064e3b]">
                      {order.service}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {order.occasion || order.description}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-3 sm:items-end">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusStyles[order.status] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {statusLabels[order.status] || order.status}
                    </span>

                    <button
                      onClick={() => handleViewOrder(order._id)}
                      disabled={detailsLoading}
                      className="text-sm font-semibold text-[#064e3b] hover:underline disabled:opacity-50"
                    >
                      {detailsLoading ? "Loading..." : "View Details →"}
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-gray-400">
                      Fabric
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {order.fabricPreference || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">
                      Preferred Delivery
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {formatDate(order.preferredDeliveryDate)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">
                      Preferred Fit
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {order.fit || "Not specified"}
                    </p>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        <footer className="mt-12 border-t border-gray-200 py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Stitch Craft. All rights reserved.
        </footer>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Order Details
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#064e3b]">
                  {selectedOrder.service}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Submitted {formatDate(selectedOrder.createdAt)}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-gray-100 px-3 py-2 text-lg hover:bg-gray-200"
                aria-label="Close order details"
              >
                ✕
              </button>
            </div>

            <div className="mt-5">
              <span
                className={`rounded-full px-3 py-2 text-xs font-semibold ${
                  statusStyles[selectedOrder.status]
                }`}
              >
                {statusLabels[selectedOrder.status]}
              </span>
            </div>

            {/* Order Information */}
            <div className="mt-8">
              <h3 className="font-bold">Order Information</h3>

              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                {[
                  ["Garment", selectedOrder.service],
                  ["Occasion", selectedOrder.occasion],
                  ["Preferred Fit", selectedOrder.fit],
                  ["Fabric", selectedOrder.fabricPreference],
                  ["Color", selectedOrder.color],
                  ["Budget", selectedOrder.budget],
                  [
                    "Delivery Date",
                    formatDate(selectedOrder.preferredDeliveryDate),
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs text-gray-400">{label}</p>
                    <p className="mt-1 text-sm font-medium">
                      {value || "Not specified"}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <p className="text-xs text-gray-400">Description</p>
                <p className="mt-1 text-sm leading-6 text-gray-700">
                  {selectedOrder.description || "No description provided."}
                </p>
              </div>
            </div>

            {/* Measurements */}
            {selectedOrder.measurements &&
              Object.keys(selectedOrder.measurements).length > 0 && (
                <div className="mt-8 border-t border-gray-100 pt-6">
                  <h3 className="font-bold">Measurements</h3>

                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {Object.entries(selectedOrder.measurements).map(
                      ([key, value]) => (
                        <div
                          key={key}
                          className="rounded-lg bg-[#f8f7f0] p-3"
                        >
                          <p className="text-xs text-gray-500">
                            {formatLabel(key)}
                          </p>
                          <p className="mt-1 font-bold text-[#064e3b]">
                            {value}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* Design Preferences */}
            {selectedOrder.designPreferences && (
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h3 className="font-bold">Design Preferences</h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {Object.entries(selectedOrder.designPreferences)
                    .filter(([, value]) => Boolean(value))
                    .map(([key, value]) => (
                      <div key={key}>
                        <p className="text-xs text-gray-400">
                          {formatLabel(key)}
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {value}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Reference Images */}
            {selectedOrder.referenceImages &&
              selectedOrder.referenceImages.length > 0 && (
                <div className="mt-8 border-t border-gray-100 pt-6">
                  <h3 className="font-bold">Reference Images</h3>

                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {selectedOrder.referenceImages.map((image, index) => (
                      <a
                        key={`${image}-${index}`}
                        href={image}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block overflow-hidden rounded-lg border border-gray-200"
                      >
                        <img
                          src={image}
                          alt={`Order reference ${index + 1}`}
                          className="h-36 w-full object-cover transition hover:scale-105"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-8 w-full rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
