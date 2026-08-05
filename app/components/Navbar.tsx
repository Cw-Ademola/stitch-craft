"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";

const links = [
  { name: "Home", href: "/" },
  { name: "Collections", href: "/collections" },
  { name: "Custom Order", href: "/custom-order" },
  { name: "Measurement Guide", href: "/measurement-guide" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Appointment", href: "/appointment" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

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
        <div className="hidden lg:flex items-center gap-8">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="font-medium text-[var(--foreground)] transition-colors duration-300 hover:text-[var(--primary)]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          <button
            onClick={() => setIsOpen(!isOpen)}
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
          </div>
        </div>
      )}
    </header>
  );
}