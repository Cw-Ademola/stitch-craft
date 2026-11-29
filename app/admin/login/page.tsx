
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminLoginPage() {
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
        `${API_URL}/api/auth/admin/login`,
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
        throw new Error(data.message || "Administrator login failed.");
      }

      if (!data.token) {
        throw new Error("No authentication token was returned.");
      }

      localStorage.setItem("adminToken", data.token);

      router.push("/admin");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#B8C9C0] bg-[#F5F2E9] px-4 py-3 text-[#26332F] placeholder:text-[#7B8580] outline-none transition focus:border-[#075B46] focus:ring-2 focus:ring-[#075B46]/20";

  return (
    <main className="min-h-screen bg-[#F8F5EC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E1D6] bg-[#FFFEFA] shadow-xl p-8 md:p-10">
        <div className="text-center mb-8">
          <Link
            href="/"
            className="text-3xl font-bold text-[#075B46] tracking-wide"
          >
            STITCH CRAFT
          </Link>

          <div className="mt-5 inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#075B46]/10">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="27"
              height="27"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#075B46"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-[#26332F] mt-4">
            Administrator Login
          </h1>

          <p className="text-[#65716B] mt-2">
            Sign in to manage your Stitch Craft platform.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-[#34443D] mb-2">
              Administrator Email
            </label>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter administrator email"
              required
              autoComplete="username"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#34443D] mb-2">
              Password
            </label>

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className={inputClass}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#52615A]">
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
            {loading ? "Signing In..." : "Sign In to Admin"}
          </button>
        </form>

        <div className="border-t border-[#E5E1D6] mt-7 pt-5 text-center">
          <p className="text-sm text-[#65716B]">
            Administrator access is restricted to approved accounts.
          </p>

          <Link
            href="/"
            className="inline-block mt-4 text-sm font-medium text-[#075B46] hover:underline"
          >
            ← Back to Website
          </Link>
        </div>
      </div>
    </main>
  );
}
