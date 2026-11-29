"use client";

import { useEffect, useState, type FormEvent } from "react";
import { adminFetch } from "../lib/adminFetch";

interface MeasurementValues {
  shoulder?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  neck?: number;
  sleeveLength?: number;
  armhole?: number;
  wrist?: number;
  shirtLength?: number;
  trouserWaist?: number;
  thigh?: number;
  knee?: number;
  trouserLength?: number;
  inseam?: number;
  ankle?: number;
}

interface Measurement {
  _id: string;
  customerName: string;
  email: string;
  phone: string;
  measurements: MeasurementValues;
  notes?: string;
  createdAt: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const measurementFields: (keyof MeasurementValues)[] = [
  "shoulder",
  "chest",
  "waist",
  "hips",
  "neck",
  "sleeveLength",
  "armhole",
  "wrist",
  "shirtLength",
  "trouserWaist",
  "thigh",
  "knee",
  "trouserLength",
  "inseam",
  "ankle",
];

const emptyForm = {
  customerName: "",
  email: "",
  phone: "",
  measurements: {} as MeasurementValues,
  notes: "",
};

export default function AdminMeasurementsPage() {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedMeasurement, setSelectedMeasurement] =
    useState<Measurement | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const fetchMeasurements = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminFetch(`${API_URL}/api/measurements`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch measurements."
        );
      }

      const data = Array.isArray(result)
        ? result
        : result.measurements || result.data || [];

      setMeasurements(data);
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
    void fetchMeasurements();
  }, []);

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (item: Measurement) => {
    setEditingId(item._id);
    setFormData({
      customerName: item.customerName,
      email: item.email,
      phone: item.phone,
      measurements: { ...item.measurements },
      notes: item.notes || "",
    });
    setShowForm(true);
    setSelectedMeasurement(null);
  };

  const handleMeasurementChange = (
    field: keyof MeasurementValues,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      measurements: {
        ...previous.measurements,
        [field]: value === "" ? undefined : Number(value),
      },
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.customerName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      alert("Please provide the customer's name, email and phone number.");
      return;
    }

    try {
      setSaving(true);

      const url = editingId
        ? `${API_URL}/api/measurements/${editingId}`
        : `${API_URL}/api/measurements`;

      const response = await adminFetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          customerName: formData.customerName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not save measurements."
        );
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
      await fetchMeasurements();
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Could not save measurements."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteMeasurement = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this measurement record?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await adminFetch(
        `${API_URL}/api/measurements/${id}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not delete measurement."
        );
      }

      setMeasurements((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (selectedMeasurement?._id === id) {
        setSelectedMeasurement(null);
      }
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Could not delete measurement."
      );
    } finally {
      setDeletingId("");
    }
  };

  const filteredMeasurements = measurements.filter((item) => {
    const searchValue = search.toLowerCase();

    return (
      item.customerName?.toLowerCase().includes(searchValue) ||
      item.email?.toLowerCase().includes(searchValue) ||
      item.phone?.toLowerCase().includes(searchValue)
    );
  });

  const formatLabel = (field: string) =>
    field.replace(/([A-Z])/g, " $1").replace(/^./, (letter) =>
      letter.toUpperCase()
    );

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
            <h1 className="text-3xl font-bold">Measurements</h1>
            <p className="mt-2 text-gray-600">
              Manage customer body measurement records.
            </p>
          </div>

          <button
            onClick={openCreateForm}
            className="w-fit rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            + Add Measurements
          </button>
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Total Records</p>
            <p className="mt-2 text-2xl font-bold">
              {measurements.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Search Results</p>
            <p className="mt-2 text-2xl font-bold">
              {filteredMeasurements.length}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="mt-7">
          <input
            type="search"
            placeholder="Search by customer name, email or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
          />
        </div>

        {/* Records */}
        <div className="mt-6">
          {loading ? (
            <div className="rounded-xl bg-white p-10 text-center text-gray-500">
              Loading measurements...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
              <p>{error}</p>
              <button
                onClick={fetchMeasurements}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          ) : filteredMeasurements.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
              <p className="text-4xl">📏</p>
              <h2 className="mt-4 text-lg font-bold">
                No measurements found
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Add a customer's measurements to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Date Added</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredMeasurements.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-semibold">
                        {item.customerName}
                      </td>
                      <td className="px-5 py-4">{item.email}</td>
                      <td className="px-5 py-4">{item.phone}</td>
                      <td className="px-5 py-4">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setSelectedMeasurement(item)}
                            className="font-semibold text-emerald-800 hover:underline"
                          >
                            View
                          </button>

                          <button
                            onClick={() => openEditForm(item)}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteMeasurement(item._id)}
                            disabled={deletingId === item._id}
                            className="font-semibold text-red-600 hover:underline disabled:opacity-50"
                          >
                            {deletingId === item._id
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

        {/* Add/Edit Measurement Form */}
        {showForm && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4 py-8">
            <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold">
                  {editingId ? "Edit Measurements" : "Add Measurements"}
                </h2>

                <button
                  onClick={() => setShowForm(false)}
                  className="text-2xl text-gray-500 hover:text-black"
                  aria-label="Close form"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Customer Name
                    </label>
                    <input
                      required
                      value={formData.customerName}
                      onChange={(event) =>
                        setFormData((previous) => ({
                          ...previous,
                          customerName: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
                      placeholder="Customer's full name"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Email Address
                    </label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(event) =>
                        setFormData((previous) => ({
                          ...previous,
                          email: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
                      placeholder="customer@example.com"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium">
                      Phone Number
                    </label>
                    <input
                      required
                      value={formData.phone}
                      onChange={(event) =>
                        setFormData((previous) => ({
                          ...previous,
                          phone: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
                      placeholder="Customer's phone number"
                    />
                  </div>
                </div>

                <div className="mt-8">
                  <h3 className="text-lg font-bold">
                    Body Measurements
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter measurements in centimetres (cm). Leave fields
                    blank if they are not available.
                  </p>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    {measurementFields.map((field) => (
                      <div key={field}>
                        <label className="mb-2 block text-sm font-medium">
                          {formatLabel(field)} (cm)
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={formData.measurements[field] ?? ""}
                          onChange={(event) =>
                            handleMeasurementChange(
                              field,
                              event.target.value
                            )
                          }
                          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
                          placeholder="e.g. 90"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7">
                  <label className="mb-2 block text-sm font-medium">
                    Additional Notes
                  </label>
                  <textarea
                    rows={4}
                    value={formData.notes}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        notes: event.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
                    placeholder="Additional measurement information..."
                  />
                </div>

                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-lg border border-gray-300 px-6 py-3 font-semibold hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-[#064e3b] px-6 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update Measurements"
                        : "Save Measurements"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Measurement Details */}
        {selectedMeasurement && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-8"
            onClick={() => setSelectedMeasurement(null)}
          >
            <div
              className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">
                    Measurement Details
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {selectedMeasurement.customerName}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedMeasurement(null)}
                  className="text-2xl text-gray-500 hover:text-black"
                  aria-label="Close details"
                >
                  ×
                </button>
              </div>

              <div className="mt-6 space-y-2 text-sm">
                <p>Email: {selectedMeasurement.email}</p>
                <p>Phone: {selectedMeasurement.phone}</p>
              </div>

              <h3 className="mb-3 mt-7 font-bold">
                Body Measurements (cm)
              </h3>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {measurementFields.map((field) => {
                  const value = selectedMeasurement.measurements?.[field];

                  return (
                    <div key={field} className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">
                        {formatLabel(field)}
                      </p>
                      <p className="mt-1 font-semibold">
                        {value !== undefined ? `${value} cm` : "Not provided"}
                      </p>
                    </div>
                  );
                })}
              </div>

              {selectedMeasurement.notes && (
                <div className="mt-6">
                  <h3 className="mb-2 font-bold">Additional Notes</h3>
                  <p className="rounded-lg bg-gray-50 p-4 text-sm">
                    {selectedMeasurement.notes}
                  </p>
                </div>
              )}

              <button
                onClick={() => openEditForm(selectedMeasurement)}
                className="mt-7 w-full rounded-lg bg-[#064e3b] px-5 py-3 font-semibold text-white hover:bg-emerald-900"
              >
                Edit Measurements
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
