"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const navigation = [
  { name: "Dashboard", href: "/customer/dashboard", icon: "▦" },
  { name: "My Orders", href: "/customer/orders", icon: "🛍" },
  { name: "My Appointments", href: "/customer/appointment", icon: "▣" },
  { name: "My Measurements", href: "/my-measurements", icon: "📏" },
  { name: "My Profile", href: "/customer/profile", icon: "👤" },
];

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [verifiedPath, setVerifiedPath] = useState<string | null>(null);
  const [errorPath, setErrorPath] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const isPublicPage =
    pathname === "/customer/login" ||
    pathname === "/customer/register";

  useEffect(() => {
    if (isPublicPage) return;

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
          setErrorPath(pathname);
          return;
        }

        setVerifiedPath(pathname);
        setErrorPath(null);
      } catch (error) {
        console.error("Customer authentication error:", error);

        if (!cancelled) setErrorPath(pathname);
      }
    };

    verifyCustomer();

    return () => {
      cancelled = true;
    };
  }, [pathname, router, isPublicPage, retryCount]);

  if (isPublicPage) {
    return <>{children}</>;
  }

  if (verifiedPath !== pathname) {
    if (errorPath === pathname) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F5EC] px-5">
          <div className="max-w-md text-center">
            <h1 className="text-xl font-bold text-[#075B46]">
              Unable to verify your account
            </h1>
            <p className="mt-3 text-sm text-gray-600">
              We couldn't connect to the server. Please check your
              connection and try again.
            </p>
            <button
              onClick={() => {
                setErrorPath(null);
                setRetryCount((count) => count + 1);
              }}
              className="mt-6 rounded-xl bg-[#075B46] px-6 py-3 font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F5EC]">
        <p className="font-medium text-[#075B46]">
          Verifying your account...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5EC] lg:flex">
      <aside className="w-full border-b border-gray-200 bg-white p-5 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <Link
          href="/customer/dashboard"
          className="text-2xl font-bold text-[#075B46]"
        >
          STITCH CRAFT
        </Link>

        <p className="mb-4 mt-8 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Customer Menu
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/customer/dashboard" &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#075B46] text-white"
                    : "text-gray-600 hover:bg-[#F0F5EF] hover:text-[#075B46]"
                }`}
              >
                <span>{item.icon}</span>
                {item.name}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/"
          className="mt-8 block border-t border-gray-100 pt-5 text-sm text-gray-600 hover:text-[#075B46]"
        >
          ↗ View Website
        </Link>
      </aside>

      <main className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}
