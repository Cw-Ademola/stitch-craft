"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

export default function Hero() {
  const router = useRouter();
  return (
    <section
      className="relative flex min-h-screen items-center justify-center overflow-hidden"
      style={{
        backgroundImage: "url('/images/hero/fashion-hero.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/65" />

      {/* Emerald Gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/70 via-black/40 to-black/70" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center px-6 text-center text-white">

        <span className="mb-6 rounded-full border border-emerald-400/50 bg-emerald-900/30 px-6 py-2 text-sm uppercase tracking-[0.35em] text-emerald-300 backdrop-blur">
          Tailored To Perfection
        </span>

        <h1 className="max-w-5xl text-6xl font-black uppercase leading-none md:text-7xl lg:text-8xl">
          Fashion Designed
        </h1>

        <h2 className="mt-2 text-5xl font-light italic text-emerald-300 md:text-6xl lg:text-7xl">
          For You
        </h2>

        <p className="mt-8 max-w-3xl text-lg leading-9 text-gray-200 md:text-xl">
          Premium bespoke tailoring where every stitch reflects elegance,
          precision, and craftsmanship. Designed exclusively for your
          personality, lifestyle, and confidence.
        </p>

        {/* Buttons */}

        <div className="mt-12 flex flex-wrap justify-center gap-6">

          <Link
            href="/collections"
            className="rounded-xl bg-emerald-600 px-10 py-5 text-lg font-semibold transition duration-300 hover:bg-emerald-700"
          >
            Explore Collections
          </Link>

          <button
            onClick={() => {
            const token = localStorage.getItem("customerToken");

            if (token) {
            router.push("/customer/appointment");
            } else {
            router.push("/customer/login?redirect=/customer/appointment");
           }
            }}
            className="rounded-xl border-2 border-white px-10 py-5 text-lg font-semibold transition duration-300 hover:bg-white hover:text-black"
            >
              Book Appointment
            </button>
        </div>

        {/* Stats */}

        <div className="mt-20 grid w-full max-w-5xl grid-cols-2 gap-8 rounded-3xl border border-white/10 bg-white/10 p-8 backdrop-blur-xl md:grid-cols-4">

          <div>
            <h3 className="text-4xl font-bold text-emerald-300">
              500+
            </h3>

            <p className="mt-2 text-gray-300">
              Custom Designs
            </p>
          </div>

          <div>
            <h3 className="text-4xl font-bold text-emerald-300">
              98%
            </h3>

            <p className="mt-2 text-gray-300">
              Happy Clients
            </p>
          </div>

          <div>
            <h3 className="text-4xl font-bold text-emerald-300">
              8+
            </h3>

            <p className="mt-2 text-gray-300">
              Years Experience
            </p>
          </div>

          <div>
            <h3 className="text-4xl font-bold text-emerald-300">
              100%
            </h3>

            <p className="mt-2 text-gray-300">
              Premium Fabrics
            </p>
          </div>

        </div>

      </div>

      {/* Scroll Down */}

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
  <ChevronDown className="h-10 w-10 text-white/80" />
</div>
    </section>
  );
}