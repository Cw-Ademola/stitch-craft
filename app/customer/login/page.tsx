"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CustomerLoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/customer/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token) {
        throw new Error("Login succeeded but no authentication token was returned.");
      }

      localStorage.setItem("customerToken", data.token);

      const redirectTo = new URLSearchParams(
        window.location.search
        ).get("redirect");

        router.push(
        redirectTo === "/customer/appointment"
        ? redirectTo
        : "/customer/dashboard"
        );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F5EC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 md:p-10">
        <div className="text-center mb-8">
          <Link
            href="/"
            className="text-3xl font-bold text-[#075B46] tracking-wide"
          >
            STITCH CRAFT
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 mt-6">
            Welcome Back
          </h1>

          <p className="text-gray-500 mt-2">
            Sign in to manage your Stitch Craft account.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              autoComplete="email"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#075B46] focus:ring-2 focus:ring-[#075B46]/10"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>

              <Link
                href="/customer/forgot-password"
                className="text-sm font-medium text-[#075B46] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#075B46] focus:ring-2 focus:ring-[#075B46]/10"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="accent-[#075B46]"
            />
            Show password
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#075B46] py-3.5 font-semibold text-white transition hover:bg-[#064735] disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-7">
          Don't have an account?{" "}
          <Link
            href="/customer/register"
            className="font-semibold text-[#075B46] hover:underline"
          >
            Create Account
          </Link>
        </p>

        <div className="border-t border-gray-100 mt-7 pt-5 text-center">
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-[#075B46]"
          >
            ← Back to Website
          </Link>
        </div>
      </div>
    </main>
  );
}
