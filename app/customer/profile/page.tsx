
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function CustomerProfilePage() {
  const [customer, setCustomer] = useState<Customer | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("customerToken");

      if (!token) {
        setAuthenticated(false);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/auth/customer/me`,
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
            setError("Your session has expired. Please log in again.");
            return;
          }

          throw new Error(data.message || "Unable to load your profile.");
        }

        setCustomer(data.customer);
        setFullName(data.customer.fullName);
        setPhone(data.customer.phone || "");
        setAuthenticated(true);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    const token = localStorage.getItem("customerToken");

    if (!token) {
      setAuthenticated(false);
      setError("Please log in before updating your profile.");
      return;
    }

    setSavingProfile(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/customer/me`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            phone: phone.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("customerToken");
          setAuthenticated(false);
        }

        throw new Error(data.message || "Unable to update your profile.");
      }

      setCustomer(data.customer);
      setSuccess(data.message || "Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setPasswordError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Your new passwords do not match.");
      return;
    }

    const token = localStorage.getItem("customerToken");

    if (!token) {
      setAuthenticated(false);
      setPasswordError("Please log in before changing your password.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/customer/change-password`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("customerToken");
          setAuthenticated(false);
        }

        throw new Error(data.message || "Unable to change your password.");
      }

      localStorage.removeItem("customerToken");

      setPasswordMessage(
        data.message || "Password changed. Please log in again."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setAuthenticated(false);
    } catch (err) {
      setPasswordError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f7f0]">
        <p className="text-sm font-medium text-[#064e3b]">
          Loading your profile...
        </p>
      </main>
    );
  }

  if (!authenticated || !customer) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f7f0] px-5">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <div className="text-5xl">♙</div>

          <h1 className="mt-5 text-2xl font-bold text-[#064e3b]">
            Sign in required
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            You need to sign in to view and manage your customer profile.
          </p>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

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
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <Link
          href="/customer/dashboard"
          className="text-sm font-medium text-[#064e3b] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-8 mt-6">
          <h1 className="text-3xl font-bold text-[#064e3b]">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information and account security.
          </p>
        </div>

        {/* Profile Overview */}
        <section className="rounded-2xl bg-[#064e3b] p-7 text-white sm:p-9">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f5ead0] text-3xl font-bold text-[#064e3b]">
              {customer.fullName.charAt(0).toUpperCase()}
            </div>

            <div>
              <h2 className="text-xl font-bold">
                {customer.fullName}
              </h2>

              <p className="mt-1 text-sm text-emerald-100">
                {customer.email}
              </p>

              <p className="mt-2 text-xs text-emerald-200">
                Stitch Craft Customer
              </p>
            </div>
          </div>
        </section>

        {/* Profile Form */}
        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Update your account details below.
          </p>

          <form onSubmit={handleProfileUpdate} className="mt-7">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Full Name
                </label>

                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#064e3b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Email Address
                </label>

                <input
                  type="email"
                  value={customer.email}
                  disabled
                  className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500"
                />

                <p className="mt-2 text-xs text-gray-400">
                  Email address cannot be changed here.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Phone Number
                </label>

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your phone number"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#064e3b]"
                />
              </div>
            </div>

            {error && (
              <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {success && (
              <p className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="mt-7 rounded-lg bg-[#064e3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        {/* Password Form */}
        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold">
            Password & Security
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Change your password to keep your account secure.
          </p>

          <form onSubmit={handlePasswordChange} className="mt-7 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Current Password
              </label>

              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#064e3b]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                New Password
              </label>

              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#064e3b]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Confirm New Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#064e3b]"
              />
            </div>

            {passwordError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {passwordError}
              </p>
            )}

            {passwordMessage && (
              <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                {passwordMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={changingPassword}
              className="rounded-lg bg-[#064e3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {changingPassword ? "Changing Password..." : "Change Password"}
            </button>
          </form>
        </section>

        <footer className="mt-12 border-t border-gray-200 py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Stitch Craft. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
