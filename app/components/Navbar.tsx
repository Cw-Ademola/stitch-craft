"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, LogOut } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";

const publicLinks = [
  { name: "Collections", href: "/collections" },
];

const customerLinks = [
  { name: "Collections", href: "/collections" },
  { name: "Custom Order", href: "/custom-order" },
  { name: "Measurement Guide", href: "/measurement-guide" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Appointment", href: "/customer/appointment" },
  { name: "Contact", href: "/contact" },
  { name: "Dashboard", href: "/customer/dashboard" },
  { name: "My Profile", href: "/customer/profile" },
  { name: "My Measurements", href: "/my-measurements" },
  { name: "My Orders", href: "/customer/orders" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const checkLogin = () => {
      setIsLoggedIn(Boolean(localStorage.getItem("customerToken")));
    };

    checkLogin();

    window.addEventListener("customerAuthChanged", checkLogin);

    return () => {
      window.removeEventListener("customerAuthChanged", checkLogin);
    };
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("customerToken");
    setIsLoggedIn(false);
    setIsOpen(false);
    router.push("/customer/login");
  };

  const links = isLoggedIn ? customerLinks : publicLinks;

  return (
    <header className="sticky top-0 z-50 bg-[var(--background)] border-b border-[var(--border)] shadow-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <Link href="/" className="flex flex-col">
          <span className="text-2xl font-bold text-[var(--primary)]">
            Stitch Craft
          </span>
          <span className="text-xs text-[var(--muted)]">
            Fashion & Custom Tailoring
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="font-medium text-[var(--foreground)] transition-colors hover:text-[var(--primary)]"
            >
              {link.name}
            </Link>
          ))}

          {!isLoggedIn ? (
            <>
              <Link
                href="/customer/register"
                className="rounded-lg bg-[var(--primary)] px-4 py-2 font-semibold text-white hover:opacity-90"
              >
                Sign Up
              </Link>

              <Link
                href="/customer/login"
                className="rounded-lg border border-[var(--primary)] px-4 py-2 font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
              >
                Login
              </Link>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
            >
              <LogOut size={17} />
              Logout
            </button>
          )}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            className="rounded-md p-2 lg:hidden"
          >
            {isOpen ? (
              <X className="h-6 w-6 text-[var(--foreground)]" />
            ) : (
              <Menu className="h-6 w-6 text-[var(--foreground)]" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--background)] lg:hidden">
          <div className="flex flex-col px-6 py-4">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-md px-3 py-3 text-[var(--foreground)] transition-colors hover:bg-[var(--primary)] hover:text-white"
              >
                {link.name}
              </Link>
            ))}

            {!isLoggedIn ? (
              <>
                <Link
                  href="/customer/register"
                  onClick={() => setIsOpen(false)}
                  className="mt-2 rounded-lg bg-[var(--primary)] px-3 py-3 text-center font-semibold text-white"
                >
                  Sign Up
                </Link>

                <Link
                  href="/customer/login"
                  onClick={() => setIsOpen(false)}
                  className="mt-2 rounded-lg border border-[var(--primary)] px-3 py-3 text-center font-semibold text-[var(--primary)]"
                >
                  Login
                </Link>
              </>
            ) : (
              <button
                onClick={handleLogout}
                className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-3 font-semibold text-white"
              >
                <LogOut size={17} />
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
