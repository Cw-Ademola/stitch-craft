"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: "▦" },
  { name: "Orders", href: "/admin/orders", icon: "🛍" },
  { name: "Appointments", href: "/admin/appointments", icon: "▣" },
  { name: "Measurements", href: "/admin/measurements", icon: "📏" },
  { name: "Portfolio", href: "/admin/portfolio", icon: "▧" },
  { name: "Reviews", href: "/admin/reviews", icon: "☆" },
  { name: "Messages", href: "/admin/messages", icon: "✉" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [verifiedPath, setVerifiedPath] = useState<string | null>(null);
  const [errorPath, setErrorPath] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const isPublicPage =
    pathname === "/admin/login" ||
    pathname === "/admin/register";

  useEffect(() => {
    if (isPublicPage) return;

    let cancelled = false;

    const verifyAdmin = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.replace("/admin/login");
        return;
      }

      if (!API_URL) {
        if (!cancelled) setErrorPath(pathname);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/admin/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (cancelled) return;

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("adminToken");
          router.replace("/admin/login");
          return;
        }

        if (!response.ok) {
          setErrorPath(pathname);
          return;
        }

        setVerifiedPath(pathname);
        setErrorPath(null);
      } catch (error) {
        console.error("Admin authentication error:", error);

        if (!cancelled) {
          setErrorPath(pathname);
        }
      }
    };

    verifyAdmin();

    return () => {
      cancelled = true;
    };
  }, [pathname, router, isPublicPage, retryCount]);

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (isPublicPage) {
    return <>{children}</>;
  }

  // Protected content is never displayed before successful verification.
  if (verifiedPath !== pathname) {
    if (errorPath === pathname) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#f8f7f0] px-5">
          <div className="max-w-md text-center">
            <h1 className="text-xl font-bold text-emerald-900">
              Unable to verify administrator access
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              We couldn't connect to the server or verify your account.
              Your dashboard remains protected. Please check that your
              backend is running and try again.
            </p>

            <button
              type="button"
              onClick={() => {
                setErrorPath(null);
                setRetryCount((count) => count + 1);
              }}
              className="mt-6 rounded-xl bg-emerald-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f7f0]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-900" />
          <p className="mt-4 text-sm font-medium text-emerald-900">
            Verifying administrator access...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f7f0] text-gray-900">
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4 lg:hidden">
        <Link
          href="/admin"
          className="text-xl font-bold tracking-tight text-emerald-900"
        >
          STITCH <span className="text-emerald-600">CRAFT</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold"
        >
          {mobileMenuOpen ? "Close ✕" : "Menu ☰"}
        </button>
      </header>

      <div className="flex min-h-screen">
        <aside
          className={`${
            mobileMenuOpen ? "block" : "hidden"
          } fixed inset-x-0 top-[65px] z-40 max-h-[calc(100vh-65px)] overflow-y-auto border-r border-gray-200 bg-white p-5 lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0`}
        >
          <Link
            href="/admin"
            className="hidden text-2xl font-bold tracking-tight text-emerald-900 lg:block"
          >
            STITCH
            <span className="text-emerald-600"> CRAFT</span>
          </Link>

          <p className="mb-7 mt-2 hidden text-xs font-medium uppercase tracking-[0.2em] text-gray-400 lg:block">
            Administration
          </p>

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-emerald-900 text-white shadow-sm"
                      : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-900"
                  }`}
                >
                  <span className="w-6 text-center text-lg">
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="mt-10 border-t border-gray-100 pt-5">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
            >
              <span className="text-lg">↗</span>
              View Website
            </Link>
          </div>

          <div className="mt-8 rounded-xl bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-900">
              Stitch Craft Admin
            </p>
            <p className="mt-1 text-xs leading-5 text-emerald-700">
              Manage your tailoring business from one place.
            </p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="hidden items-center justify-between border-b border-gray-200 bg-white px-8 py-5 lg:flex">
            <p className="text-sm text-gray-500">
              Stitch Craft / Administration
            </p>

            <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
              Admin Panel
            </span>
          </div>

          <div className="min-h-[calc(100vh-70px)]">{children}</div>
        </div>
      </div>
    </div>
  );
}
