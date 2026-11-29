
"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "../lib/adminFetch";

interface Appointment {
  _id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  appointmentDate: string;
  message?: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  createdAt: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const statuses = ["pending", "confirmed", "cancelled", "completed"];

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminFetch(`${API_URL}/api/appointments`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load appointments."
        );
      }

      const data = Array.isArray(result)
        ? result
        : result.appointments || result.data || [];

      setAppointments(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAppointments();
  }, []);

  const updateStatus = async (
    appointmentId: string,
    status: Appointment["status"]
  ) => {
    try {
      setUpdatingId(appointmentId);

      const response = await adminFetch(
        `${API_URL}/api/appointments/${appointmentId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not update appointment."
        );
      }

      await fetchAppointments();

      setSelectedAppointment((previous) =>
        previous?._id === appointmentId
          ? { ...previous, status }
          : previous
      );
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Appointment update failed."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const deleteAppointment = async (appointmentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this appointment?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(appointmentId);

      const response = await adminFetch(
        `${API_URL}/api/appointments/${appointmentId}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not delete appointment."
        );
      }

      setAppointments((previous) =>
        previous.filter(
          (appointment) => appointment._id !== appointmentId
        )
      );

      if (selectedAppointment?._id === appointmentId) {
        setSelectedAppointment(null);
      }
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Appointment deletion failed."
      );
    } finally {
      setDeletingId("");
    }
  };

  const formatStatus = (status: string) =>
    status.replace("_", " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );

  const statusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      appointment.name?.toLowerCase().includes(searchValue) ||
      appointment.email?.toLowerCase().includes(searchValue) ||
      appointment.phone?.toLowerCase().includes(searchValue) ||
      appointment.service?.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "all" ||
      appointment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <main className="min-h-screen bg-[#f8f7f0] px-5 py-8 text-gray-900 sm:px-10">
      <div className="mx-auto max-w-7xl">
        <a
          href="/admin"
          className="text-sm font-medium text-emerald-800 hover:underline"
        >
          ← Back to Dashboard
        </a>

        <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold">Appointments</h1>
            <p className="mt-2 text-gray-600">
              Manage customer bookings and appointment requests.
            </p>
          </div>

          <button
            onClick={() => void fetchAppointments()}
            className="w-fit rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            Refresh Appointments
          </button>
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            {
              label: "Total Appointments",
              value: appointments.length,
            },
            {
              label: "Pending",
              value: appointments.filter(
                (item) => item.status === "pending"
              ).length,
            },
            {
              label: "Confirmed",
              value: appointments.filter(
                (item) => item.status === "confirmed"
              ).length,
            },
            {
              label: "Completed",
              value: appointments.filter(
                (item) => item.status === "completed"
              ).length,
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

        {/* Search and Filter */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            placeholder="Search by name, email, phone or service..."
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

        {/* Appointment List */}
        <div className="mt-6">
          {loading ? (
            <div className="rounded-xl bg-white p-10 text-center text-gray-500">
              Loading appointments...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
              <p>{error}</p>
              <button
                onClick={() => void fetchAppointments()}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
              <p className="text-4xl">📅</p>
              <h2 className="mt-4 text-lg font-bold">
                No appointments found
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Customer bookings will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Service</th>
                    <th className="px-5 py-4">Appointment Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredAppointments.map((appointment) => (
                    <tr
                      key={appointment._id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold">
                          {appointment.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {appointment.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {appointment.service}
                      </td>

                      <td className="px-5 py-4">
                        {new Date(
                          appointment.appointmentDate
                        ).toLocaleString()}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(appointment.status)}`}
                        >
                          {formatStatus(appointment.status)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              setSelectedAppointment(appointment)
                            }
                            className="font-semibold text-emerald-800 hover:underline"
                          >
                            View
                          </button>

                          <button
                            onClick={() =>
                              void deleteAppointment(appointment._id)
                            }
                            disabled={
                              deletingId === appointment._id
                            }
                            className="font-semibold text-red-600 hover:underline disabled:opacity-50"
                          >
                            {deletingId === appointment._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Appointment Details */}
        {selectedAppointment && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-8"
            onClick={() => setSelectedAppointment(null)}
          >
            <div
              className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">
                    Appointment Details
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Customer: {selectedAppointment.name}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedAppointment(null)}
                  className="text-2xl text-gray-500 hover:text-black"
                  aria-label="Close appointment details"
                >
                  ×
                </button>
              </div>

              <div className="mt-7 space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Customer Name</p>
                  <p className="font-semibold">
                    {selectedAppointment.name}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-semibold">
                    {selectedAppointment.email}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-semibold">
                    {selectedAppointment.phone}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Service</p>
                  <p className="font-semibold">
                    {selectedAppointment.service}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Appointment Date
                  </p>
                  <p className="font-semibold">
                    {new Date(
                      selectedAppointment.appointmentDate
                    ).toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Additional Message
                  </p>
                  <p className="rounded-lg bg-gray-50 p-4 text-sm leading-6">
                    {selectedAppointment.message ||
                      "No additional message."}
                  </p>
                </div>
              </div>

              <div className="mt-7 border-t border-gray-200 pt-6">
                <label className="mb-2 block text-sm font-bold">
                  Update Appointment Status
                </label>

                <select
                  value={selectedAppointment.status}
                  onChange={(event) =>
                    void updateStatus(
                      selectedAppointment._id,
                      event.target.value as Appointment["status"]
                    )
                  }
                  disabled={
                    updatingId === selectedAppointment._id
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>

                {updatingId === selectedAppointment._id && (
                  <p className="mt-2 text-sm text-gray-500">
                    Updating appointment...
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
