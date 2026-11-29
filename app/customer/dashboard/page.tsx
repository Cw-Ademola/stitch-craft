"use client";

import Link from "next/link";

const quickActions = [
  {
    title: "Place a Custom Order",
    description: "Bring your fashion ideas to life with a custom design.",
    href: "/custom-order",
    icon: "✂",
  },
  {
    title: "Book an Appointment",
    description: "Schedule a consultation with our fashion team.",
    href: "/customer/appointment",
    icon: "▦",
  },
  {
    title: "Add Measurements",
    description: "Save your body measurements for future orders.",
    href: "/my-measurements",
    icon: "📏",
  },
];

export default function CustomerDashboardPage() {
  return (
    <main className="min-h-screen bg-[#f8f7f0] text-gray-900">

      {/* Top Navigation */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-5 sm:px-8">
        <div>
          <Link
            href="/"
            className="text-xl font-bold text-[#064e3b] lg:hidden"
          >
            Stitch Craft
          </Link>

          <p className="hidden text-sm text-gray-500 lg:block">
            Customer Portal / Dashboard
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="hidden text-sm font-medium text-gray-600 hover:text-[#064e3b] sm:block"
          >
            Visit Website
          </Link>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#064e3b] font-bold text-white">
            C
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">

        {/* Welcome */}
        <section className="rounded-2xl bg-[#064e3b] p-6 text-white sm:p-9">
          <p className="text-sm font-medium text-emerald-200">
            YOUR PERSONAL FASHION SPACE
          </p>

          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
            Welcome to your dashboard!
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-100 sm:text-base">
            Manage your measurements, keep track of your orders, book
            appointments and stay connected with Stitch Craft.
          </p>

          <Link
            href="/custom-order"
            className="mt-6 inline-flex rounded-lg bg-[#f5ead0] px-6 py-3 text-sm font-bold text-[#064e3b] transition hover:bg-white"
          >
            Start a Custom Order
          </Link>
        </section>

        {/* Overview */}
        <section className="mt-9">
          <div className="mb-5">
            <h2 className="text-xl font-bold">Your Overview</h2>
            <p className="mt-1 text-sm text-gray-500">
              A quick look at your activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              {
                title: "Total Orders",
                value: "0",
                description: "All your custom orders",
                icon: "🛍",
              },
              {
                title: "Appointments",
                value: "0",
                description: "Your scheduled appointments",
                icon: "▦",
              },
              {
                title: "Saved Measurements",
                value: "0",
                description: "Your measurement records",
                icon: "📏",
              },
            ].map((stat) => (
              <div
                key={stat.title}
                className="rounded-xl border border-gray-200 bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>
                  <span className="text-2xl">{stat.icon}</span>
                </div>

                <p className="mt-4 text-3xl font-bold">{stat.value}</p>

                <p className="mt-1 text-xs text-gray-500">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold">Quick Actions</h2>
            <p className="mt-1 text-sm text-gray-500">
              What would you like to do today?
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                href={action.href}
                className="group rounded-xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-700 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl text-[#064e3b]">
                  {action.icon}
                </span>

                <h3 className="mt-5 font-bold transition group-hover:text-[#064e3b]">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {action.description}
                </p>

                <p className="mt-5 text-sm font-semibold text-[#064e3b]">
                  Get started →
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold">Recent Activity</h2>
            <p className="mt-1 text-sm text-gray-500">
              Your latest orders and appointments will appear here.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
            <span className="text-4xl">🧵</span>

            <h3 className="mt-4 font-bold">Nothing here yet</h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              Once you place an order or book an appointment, your recent
              activity will appear here.
            </p>

            <Link
              href="/custom-order"
              className="mt-5 inline-flex rounded-lg bg-[#064e3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
            >
              Explore Custom Orders
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-gray-200 py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Stitch Craft. All rights reserved.
        </footer>

      </div>
    </main>
  );
}
