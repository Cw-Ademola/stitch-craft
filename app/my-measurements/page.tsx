"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const measurementFields = [
  { name: "shoulder", label: "Shoulder" },
  { name: "chest", label: "Chest" },
  { name: "waist", label: "Waist" },
  { name: "hips", label: "Hips" },
  { name: "neck", label: "Neck" },
  { name: "sleeveLength", label: "Sleeve Length" },
  { name: "armhole", label: "Armhole" },
  { name: "wrist", label: "Wrist" },
  { name: "shirtLength", label: "Shirt Length" },
  { name: "trouserWaist", label: "Trouser Waist" },
  { name: "thigh", label: "Thigh" },
  { name: "knee", label: "Knee" },
  { name: "trouserLength", label: "Trouser Length" },
  { name: "inseam", label: "Inseam" },
  { name: "ankle", label: "Ankle" },
];

type MeasurementValues = Record<string, string>;

interface SavedMeasurement {
  _id: string;
  phone: string;
  notes?: string;
  measurements: Record<string, number>;
  createdAt?: string;
}

const emptyMeasurements: MeasurementValues = Object.fromEntries(
  measurementFields.map((field) => [field.name, ""])
);

function MyMeasurementsContent() {
  const [measurements, setMeasurements] =
    useState<MeasurementValues>(emptyMeasurements);

  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [savedMeasurements, setSavedMeasurements] =
    useState<SavedMeasurement[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loginRequired, setLoginRequired] = useState(false);

  const getToken = () => {
    return localStorage.getItem("customerToken");
  };

  const fetchMeasurements = async () => {
    const token = getToken();

    if (!token) {
      setLoginRequired(true);
      setPageLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/measurements/my`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to retrieve measurements."
        );
      }

      setSavedMeasurements(result.data || []);
      setLoginRequired(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to retrieve measurements."
      );
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchMeasurements();
  }, []);

  const handleMeasurementChange = (
    name: string,
    value: string
  ) => {
    setMeasurements((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setMeasurements({ ...emptyMeasurements });
    setPhone("");
    setNotes("");
    setEditingId(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      setLoginRequired(true);
      setErrorMessage("Please log in to save your measurements.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const numericMeasurements = Object.fromEntries(
        Object.entries(measurements)
          .filter(([, value]) => value.trim() !== "")
          .map(([key, value]) => [key, Number(value)])
      );

      if (Object.keys(numericMeasurements).length === 0) {
        throw new Error("Please enter at least one measurement.");
      }

      const payload = {
        measurements: numericMeasurements,
        phone,
        notes,
      };

      const url = editingId
        ? `${API_URL}/api/measurements/my/${editingId}`
        : `${API_URL}/api/measurements/my`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to save measurements."
        );
      }

      setSuccessMessage(
        result.message || "Measurements saved successfully."
      );

      resetForm();
      await fetchMeasurements();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: SavedMeasurement) => {
    const updatedValues = { ...emptyMeasurements };

    measurementFields.forEach((field) => {
      const value = item.measurements[field.name];

      updatedValues[field.name] =
        value !== undefined ? String(value) : "";
    });

    setMeasurements(updatedValues);
    setPhone(item.phone || "");
    setNotes(item.notes || "");
    setEditingId(item._id);

    setSuccessMessage("");
    setErrorMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this measurement record?"
    );

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      setLoginRequired(true);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/measurements/my/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to delete measurement."
        );
      }

      setSuccessMessage(
        result.message || "Measurement deleted successfully."
      );

      if (editingId === id) {
        resetForm();
      }

      await fetchMeasurements();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete measurement."
      );
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] px-5 py-16">
      <div className="mx-auto max-w-6xl">

        <div className="mb-12 text-center">
          <p className="mb-3 font-semibold uppercase tracking-widest text-emerald-700">
            Stitch Craft
          </p>

          <h1 className="text-4xl font-bold text-[var(--foreground)] md:text-5xl">
            My Measurements
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-[var(--muted)]">
            Save your personal body measurements and make
            future custom clothing orders easier.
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

        {loginRequired && (
          <div className="mb-8 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-900">
            <h2 className="font-bold">Customer login required</h2>
            <p className="mt-2 text-sm">
              Your measurements are private. Once we connect
              customer login, you will be able to save and view
              your personal records here.
            </p>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-3">

          <section className="rounded-3xl bg-white p-7 shadow-lg dark:bg-zinc-900 lg:col-span-2">

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                {editingId ? "Edit Measurements" : "Add Measurements"}
              </h2>

              <p className="mt-2 text-sm text-[var(--muted)]">
                Enter your measurements in centimetres (cm).
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-7">

              <div>
                <label className="mb-2 block font-medium">
                  Phone Number
                </label>

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234..."
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 dark:bg-zinc-800"
                />
              </div>

              <div>
                <h3 className="mb-4 font-semibold text-emerald-700">
                  Body Measurements (cm)
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">

                  {measurementFields.map((field) => (
                    <div key={field.name}>
                      <label className="mb-2 block text-sm font-medium">
                        {field.label}
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={measurements[field.name]}
                        onChange={(e) =>
                          handleMeasurementChange(
                            field.name,
                            e.target.value
                          )
                        }
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 dark:bg-zinc-800"
                      />
                    </div>
                  ))}

                </div>
              </div>

              <div>
                <label className="mb-2 block font-medium">
                  Additional Notes
                </label>

                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional information about your measurements..."
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600 dark:bg-zinc-800"
                />
              </div>

              <div className="flex flex-wrap gap-4">

                <button
                  type="submit"
                  disabled={loading || loginRequired}
                  className="flex-1 rounded-xl bg-emerald-700 px-6 py-4 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading
                    ? "Saving..."
                    : editingId
                    ? "Update Measurements"
                    : "Save Measurements"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-gray-300 px-6 py-4 font-semibold"
                  >
                    Cancel Edit
                  </button>
                )}

              </div>
            </form>
          </section>

          <aside className="space-y-6">

            <div className="rounded-3xl bg-emerald-800 p-7 text-white">
              <h2 className="text-xl font-bold">
                Measurement Guide
              </h2>

              <p className="mt-3 text-sm leading-7 text-emerald-50">
                For accurate clothing measurements, use a
                flexible measuring tape. Keep it comfortably
                fitted without pulling it too tightly.
              </p>

              <a
                href="/measurement-guide"
                className="mt-6 inline-block rounded-xl bg-white px-5 py-3 font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                View Measurement Guide
              </a>
            </div>

            <div className="rounded-3xl border border-emerald-100 bg-[#fffdf5] p-7 dark:bg-zinc-900">
              <h3 className="font-bold text-emerald-800 dark:text-emerald-400">
                Helpful Tip
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300">
                Record your measurements carefully. If your
                body measurements change, update your saved
                record before placing your next order.
              </p>
            </div>

          </aside>
        </div>

        <section className="mt-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-[var(--foreground)]">
              Saved Measurements
            </h2>

            <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
              {savedMeasurements.length} Records
            </span>
          </div>

          {pageLoading ? (
            <p className="py-10 text-center text-[var(--muted)]">
              Loading your measurements...
            </p>
          ) : savedMeasurements.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-gray-300 p-10 text-center">
              <h3 className="text-xl font-semibold">
                No saved measurements yet
              </h3>

              <p className="mt-3 text-[var(--muted)]">
                Your saved measurement records will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">

              {savedMeasurements.map((item) => (
                <div
                  key={item._id}
                  className="rounded-2xl bg-white p-6 shadow-md dark:bg-zinc-900"
                >
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <h3 className="font-bold">
                      Measurement Record
                    </h3>

                    <span className="text-xs text-[var(--muted)]">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : ""}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {measurementFields.map((field) => {
                      const value = item.measurements[field.name];

                      if (value === undefined || value === null) {
                        return null;
                      }

                      return (
                        <div key={field.name}>
                          <p className="text-xs text-[var(--muted)]">
                            {field.label}
                          </p>

                          <p className="mt-1 font-semibold">
                            {value} cm
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {item.notes && (
                    <p className="mt-5 border-t border-gray-200 pt-4 text-sm text-[var(--muted)]">
                      {item.notes}
                    </p>
                  )}

                  <div className="mt-6 flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="flex-1 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      className="flex-1 rounded-xl border border-red-300 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

            </div>
          )}
        </section>

      </div>
    </main>
  );
}

export default function MyMeasurementsPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const verifyCustomer = async () => {
      const token = localStorage.getItem("customerToken");

      if (!token) {
        router.replace("/customer/login");
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/auth/customer/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (cancelled) return;

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("customerToken");
          router.replace("/customer/login");
          return;
        }

        if (!response.ok) {
          setError(true);
          setChecking(false);
          return;
        }

        setChecking(false);
      } catch (error) {
        console.error("Measurement authentication error:", error);

        if (!cancelled) {
          setError(true);
          setChecking(false);
        }
      }
    };

    verifyCustomer();

    return () => {
      cancelled = true;
    };
  }, [router, retry]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f7f0]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-900" />
          <p className="mt-4 text-sm font-medium text-emerald-900">
            Verifying your customer account...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f7f0] px-5">
        <div className="max-w-md text-center">
          <h2 className="text-xl font-bold text-emerald-900">
            Unable to verify your account
          </h2>

          <p className="mt-3 text-sm text-gray-600">
            We couldn't connect to the server. Your measurements
            remain protected. Please try again.
          </p>

          <button
            type="button"
            onClick={() => {
              setChecking(true);
              setError(false);
              setRetry((previous) => previous + 1);
            }}
            className="mt-6 rounded-xl bg-emerald-900 px-6 py-3 font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return <MyMeasurementsContent />;
}

