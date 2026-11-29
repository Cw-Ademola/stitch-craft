"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface PendingAdmin {
  _id: string;
  fullName: string;
  email: string;
  role: string;
  status: string;
  createdAt?: string;
}

const statistics = [
  {
    title: "Custom Orders",
    value: "0",
    description: "Total customer orders",
    icon: "🛍️",
  },
  {
    title: "Appointments",
    value: "0",
    description: "Total appointments",
    icon: "📅",
  },
  {
    title: "Measurements",
    value: "0",
    description: "Saved measurements",
    icon: "📏",
  },
  {
    title: "Portfolio Items",
    value: "0",
    description: "Fashion designs",
    icon: "👗",
  },
  {
    title: "Customer Reviews",
    value: "0",
    description: "Customer feedback",
    icon: "⭐",
  },
  {
    title: "Messages",
    value: "0",
    description: "Customer enquiries",
    icon: "✉️",
  },
];

const managementSections = [
  {
    title: "Manage Orders",
    description:
      "View customer orders, design requests and update order progress.",
    href: "/admin/orders",
    icon: "🛍️",
  },
  {
    title: "Manage Appointments",
    description:
      "View bookings and manage appointment schedules.",
    href: "/admin/appointments",
    icon: "📅",
  },
  {
    title: "Manage Measurements",
    description:
      "Create, view and update customer measurements.",
    href: "/admin/measurements",
    icon: "📏",
  },
  {
    title: "Manage Portfolio",
    description:
      "Upload designs and manage your fashion portfolio.",
    href: "/admin/portfolio",
    icon: "👗",
  },
  {
    title: "Manage Reviews",
    description:
      "Approve, review and manage customer feedback.",
    href: "/admin/reviews",
    icon: "⭐",
  },
  {
    title: "Manage Messages",
    description:
      "Read customer enquiries and manage responses.",
    href: "/admin/messages",
    icon: "✉️",
  },
];

export default function AdminDashboard() {
  const [pendingAdmins, setPendingAdmins] = useState<PendingAdmin[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [adminError, setAdminError] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  // ==========================================
  // FETCH PENDING ADMINISTRATORS
  // ==========================================

  const fetchPendingAdmins = useCallback(async () => {
    setLoadingAdmins(true);
    setAdminError("");
    setAdminMessage("");

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setAdminError("Please log in as a Super Admin to manage administrator requests.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/auth/admin/pending`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to retrieve administrator requests."
        );
      }

      setPendingAdmins(data.data || []);
    } catch (error) {
      setAdminError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoadingAdmins(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingAdmins();
  }, [fetchPendingAdmins]);

  // ==========================================
  // APPROVE OR REJECT ADMINISTRATOR
  // ==========================================

  const handleAdminAction = async (
    id: string,
    action: "approve" | "reject"
  ) => {
    const confirmed = window.confirm(
      action === "approve"
        ? "Are you sure you want to approve this administrator?"
        : "Are you sure you want to reject this administrator?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(id);
      setAdminError("");
      setAdminMessage("");

      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Please log in as a Super Admin.");
      }

      const response = await fetch(
        `${API_URL}/api/auth/admin/${action}/${id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Unable to ${action} administrator.`
        );
      }

      setAdminMessage(data.message);
      await fetchPendingAdmins();
    } catch (error) {
      setAdminError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* WELCOME SECTION */}
        <section>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Overview
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Welcome to Stitch Craft
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
            Manage your tailoring business, customer orders,
            appointments, measurements and everything happening
            on your platform.
          </p>
        </section>

        {/* STATISTICS */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Business Overview
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              A summary of your Stitch Craft activities.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {statistics.map((stat) => (
              <div
                key={stat.title}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>

                  <span className="text-2xl">{stat.icon}</span>
                </div>

                <h3 className="mt-5 text-3xl font-bold text-gray-900">
                  {stat.value}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SUPER ADMIN APPROVAL SECTION */}
        <section className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
                Super Admin
              </p>

              <h2 className="mt-2 text-xl font-bold text-gray-900">
                Administrator Approvals
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Review and manage administrator registration requests.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchPendingAdmins}
              disabled={loadingAdmins}
              className="rounded-lg border border-emerald-800 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-50"
            >
              {loadingAdmins ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          {adminError && (
            <div
              role="alert"
              className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {adminError}
            </div>
          )}

          {adminMessage && (
            <div
              role="status"
              className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
            >
              {adminMessage}
            </div>
          )}

          {loadingAdmins ? (
            <p className="py-10 text-center text-sm text-gray-500">
              Loading administrator requests...
            </p>
          ) : !adminError && pendingAdmins.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-3xl">📋</p>

              <h3 className="mt-3 font-semibold text-gray-800">
                No Pending Requests
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                There are currently no administrator registrations
                waiting for approval.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {pendingAdmins.map((admin) => (
                <div
                  key={admin._id}
                  className="flex flex-col justify-between gap-5 rounded-xl border border-gray-200 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-bold text-gray-900">
                      {admin.fullName}
                    </h3>

                    <p className="mt-1 text-sm text-gray-600">
                      {admin.email}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
                        Pending Approval
                      </span>

                      <span className="text-xs text-gray-500">
                        Role: {admin.role}
                      </span>
                    </div>

                    {admin.createdAt && (
                      <p className="mt-2 text-xs text-gray-400">
                        Registered:{" "}
                        {new Date(admin.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleAdminAction(admin._id, "approve")
                      }
                      disabled={processingId !== null}
                      className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {processingId === admin._id
                        ? "Processing..."
                        : "Approve"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleAdminAction(admin._id, "reject")
                      }
                      disabled={processingId !== null}
                      className="rounded-lg border border-red-300 px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* MANAGEMENT SECTIONS */}
        <section className="mt-12">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Quick Management
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select a section to manage your business.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {managementSections.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-emerald-700 hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl transition group-hover:bg-emerald-900">
                  <span className="transition group-hover:scale-110">
                    {section.icon}
                  </span>
                </div>

                <h3 className="mt-5 font-bold text-gray-900 group-hover:text-emerald-800">
                  {section.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {section.description}
                </p>

                <div className="mt-5 text-sm font-semibold text-emerald-800">
                  Open Section →
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-14 border-t border-gray-200 py-6">
          <p className="text-center text-xs text-gray-500">
            © {new Date().getFullYear()} Stitch Craft. Admin Dashboard.
          </p>
        </footer>

      </div>
    </main>
  );
}
