"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { faqs } from "../data/faq";

export default function FAQ() {
  const [openId, setOpenId] = useState<number | null>(null);

  const toggleFAQ = (id: number) => {
    if (openId === id) {
      setOpenId(null);
    } else {
      setOpenId(id);
    }
  };

  return (
    <section className="bg-[var(--background)] py-20">
      <div className="mx-auto max-w-5xl px-6">

        {/* Heading */}

        <div className="mb-14 text-center">
          <span className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">
            Frequently Asked Questions
          </span>

          <h2 className="mt-4 text-4xl font-bold text-[var(--foreground)] md:text-5xl">
            Everything You Need To Know
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-[var(--muted)]">
            Find answers to the most common questions about our tailoring
            services, custom orders, appointments, and delivery.
          </p>
        </div>

        {/* FAQ Items */}

        <div className="space-y-5">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <button
                onClick={() => toggleFAQ(faq.id)}
                className="flex w-full items-center justify-between px-6 py-5 text-left"
              >
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  {faq.question}
                </h3>

                {openId === faq.id ? (
                  <ChevronUp className="text-emerald-600" size={24} />
                ) : (
                  <ChevronDown className="text-emerald-600" size={24} />
                )}
              </button>

              {openId === faq.id && (
                <div className="border-t border-gray-200 px-6 py-5">
                  <p className="leading-8 text-[var(--muted)]">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}