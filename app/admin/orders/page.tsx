
"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "../lib/adminFetch";

interface CustomOrder {
  _id: string;
  customerName: string;
  email: string;
  phone: string;
  gender?: string;
  service: string;
  description: string;
  occasion?: string;
  fit?: string;
  fabricPreference?: string;
  color?: string;
  budget?: string;
  preferredDeliveryDate?: string;
  measurements?: Record<string, number>;
  designPreferences?: Record<string, string>;
  referenceImages: string[];
  status: string;
  notes?: string;
  createdAt: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const statuses = [
  "pending",
  "reviewed",
  "quoted",
  "approved",
  "in_progress",
  "completed",
  "cancelled",
];

async function readResponse(response: Response) {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    throw new Error("The server returned an invalid response.");
  }
}

function extractOrders(result: any): CustomOrder[] {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.orders)) return result.orders;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.orders)) return result.data.orders;

  return [];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] =
    useState<CustomOrder | null>(null);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminFetch(
        `${API_URL}/api/custom-orders`
      );

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch orders.");
      }

      const data = extractOrders(result);
      setOrders(data);

      setSelectedOrder((previous) => {
        if (!previous) return null;

        return data.find((order) => order._id === previous._id) || null;
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId: string, status: string) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const response = await adminFetch(
        `${API_URL}/api/custom-orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Could not update order status.");
      }

      const updatedOrder =
        result.order || result.data?.order || result.data;

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId
            ? {
                ...order,
                status: updatedOrder?.status || status,
              }
            : order
        )
      );

      setSelectedOrder((previous) =>
        previous?._id === orderId
          ? {
              ...previous,
              status: updatedOrder?.status || status,
            }
          : previous
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setUpdatingId("");
    }
  };

  const deleteOrder = async (orderId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this order?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(orderId);

      const response = await adminFetch(
        `${API_URL}/api/custom-orders/${orderId}`,
        {
          method: "DELETE",
        }
      );

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Could not delete order.");
      }

      setOrders((previous) =>
        previous.filter((order) => order._id !== orderId)
      );

      setSelectedOrder((previous) =>
        previous?._id === orderId ? null : previous
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeletingId("");
    }
  };

  const filteredOrders = orders.filter((order) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      order.customerName?.toLowerCase().includes(searchValue) ||
      order.email?.toLowerCase().includes(searchValue) ||
      order.phone?.toLowerCase().includes(searchValue) ||
      order.service?.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatStatus = (status: string) =>
    status.replace("_", " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );

  const statusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "approved":
        return "bg-emerald-100 text-emerald-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "quoted":
        return "bg-purple-100 text-purple-800";
      case "reviewed":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f7f0] px-5 py-8 text-gray-900 sm:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <a
            href="/admin"
            className="text-sm font-medium text-emerald-800 hover:underline"
          >
            ← Back to Dashboard
          </a>

          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold">Custom Orders</h1>
              <p className="mt-2 text-gray-600">
                View and manage customer clothing orders.
              </p>
            </div>

            <button
              onClick={() => void fetchOrders()}
              disabled={loading}
              className="rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh Orders"}
            </button>
          </div>
        </div>

        <div className="mb-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Orders", value: orders.length },
            {
              label: "Pending",
              value: orders.filter((order) => order.status === "pending").length,
            },
            {
              label: "In Progress",
              value: orders.filter((order) => order.status === "in_progress").length,
            },
            {
              label: "Completed",
              value: orders.filter((order) => order.status === "completed").length,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            placeholder="Search by name, email, phone or garment..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
          >
            <option value="all">All Statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            Loading custom orders...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
            <p>{error}</p>
            <button
              onClick={() => void fetchOrders()}
              className="mt-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <p className="text-4xl">📦</p>
            <h2 className="mt-4 text-lg font-bold">No orders found</h2>
            <p className="mt-2 text-sm text-gray-500">
              Customer orders will appear here when submitted.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Garment</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold">{order.customerName}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {order.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">{order.service}</td>

                    <td className="px-5 py-4">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(order.status)}`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="font-semibold text-emerald-800 hover:underline"
                        >
                          View
                        </button>

                        <button
                          onClick={() => void deleteOrder(order._id)}
                          disabled={deletingId === order._id}
                          className="font-semibold text-red-600 hover:underline disabled:opacity-50"
                        >
                          {deletingId === order._id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedOrder && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-8"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="my-auto w-full max-w-3xl rounded-2xl bg-white p-6 sm:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">Order Details</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Customer: {selectedOrder.customerName}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-2xl text-gray-500 hover:text-black"
                  aria-label="Close order details"
                >
                  ×
                </button>
              </div>

              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="mb-3 font-bold">Customer Information</h3>
                  <p className="text-sm">Email: {selectedOrder.email}</p>
                  <p className="mt-2 text-sm">Phone: {selectedOrder.phone}</p>
                  <p className="mt-2 text-sm">
                    Gender: {selectedOrder.gender || "Not specified"}
                  </p>
                </div>

                <div>
                  <h3 className="mb-3 font-bold">Garment Details</h3>
                  <p className="text-sm">Service: {selectedOrder.service}</p>
                  <p className="mt-2 text-sm">
                    Occasion: {selectedOrder.occasion || "Not specified"}
                  </p>
                  <p className="mt-2 text-sm">
                    Fit: {selectedOrder.fit || "Not specified"}
                  </p>
                  <p className="mt-2 text-sm">
                    Fabric: {selectedOrder.fabricPreference || "Not specified"}
                  </p>
                  <p className="mt-2 text-sm">
                    Colour: {selectedOrder.color || "Not specified"}
                  </p>
                  <p className="mt-2 text-sm">
                    Budget: {selectedOrder.budget || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="mb-2 font-bold">Description</h3>
                <p className="rounded-lg bg-gray-50 p-4 text-sm leading-6">
                  {selectedOrder.description || "No description provided."}
                </p>
              </div>

              <div className="mt-6">
                <h3 className="mb-2 font-bold">Measurements (cm)</h3>
                {selectedOrder.measurements &&
                Object.keys(selectedOrder.measurements).length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {Object.entries(selectedOrder.measurements).map(
                      ([key, value]) => (
                        <div key={key} className="rounded-lg bg-gray-50 p-3">
                          <p className="text-xs capitalize text-gray-500">
                            {key.replace(/([A-Z])/g, " $1")}
                          </p>
                          <p className="mt-1 font-semibold">{value} cm</p>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No measurements provided.
                  </p>
                )}
              </div>

              <div className="mt-6">
                <h3 className="mb-2 font-bold">Design Preferences</h3>
                {selectedOrder.designPreferences &&
                Object.keys(selectedOrder.designPreferences).length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {Object.entries(selectedOrder.designPreferences).map(
                      ([key, value]) => (
                        <div key={key} className="rounded-lg bg-gray-50 p-3">
                          <p className="text-xs capitalize text-gray-500">
                            {key.replace(/([A-Z])/g, " $1")}
                          </p>
                          <p className="mt-1 text-sm font-semibold">{value}</p>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No design preferences provided.
                  </p>
                )}
              </div>

              <div className="mt-6">
                <h3 className="mb-3 font-bold">Reference Images</h3>
                {selectedOrder.referenceImages?.length ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {selectedOrder.referenceImages.map((image, index) => (
                      <a
                        key={`${image}-${index}`}
                        href={image}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={image}
                          alt={`Order reference ${index + 1}`}
                          className="h-40 w-full rounded-lg object-cover"
                        />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No reference images uploaded.
                  </p>
                )}
              </div>

              {selectedOrder.notes && (
                <div className="mt-6">
                  <h3 className="mb-2 font-bold">Additional Notes</h3>
                  <p className="rounded-lg bg-gray-50 p-4 text-sm">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}

              <div className="mt-7 border-t border-gray-200 pt-6">
                <label className="mb-2 block text-sm font-bold">
                  Update Order Status
                </label>

                <select
                  value={selectedOrder.status}
                  onChange={(event) =>
                    void updateStatus(selectedOrder._id, event.target.value)
                  }
                  disabled={updatingId === selectedOrder._id}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>

                {updatingId === selectedOrder._id && (
                  <p className="mt-2 text-sm text-gray-500">
                    Updating order status...
                  </p>
                )}

                <p className="mt-3 text-xs text-gray-500">
                  Preferred delivery:{" "}
                  {selectedOrder.preferredDeliveryDate
                    ? new Date(
                        selectedOrder.preferredDeliveryDate
                      ).toLocaleDateString()
                    : "Not specified"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
