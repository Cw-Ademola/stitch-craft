import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaXTwitter,
} from "react-icons/fa6";

import { Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[var(--primary)] text-white">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <h2 className="text-2xl font-bold">Stitch Craft</h2>
            <p className="mt-4 text-sm leading-7 text-white/80">
              Crafting timeless fashion with precision, creativity, and
              elegance. We specialize in bespoke tailoring and custom-made
              outfits for every occasion.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">Quick Links</h3>

            <ul className="space-y-3">
              <li>
                <Link href="/" className="hover:text-emerald-200">
                  Home
                </Link>
              </li>

              <li>
                <Link href="/collections" className="hover:text-emerald-200">
                  Collections
                </Link>
              </li>

              <li>
                <Link href="/custom-order" className="hover:text-emerald-200">
                  Custom Order
                </Link>
              </li>

              <li>
                <Link
                  href="/measurement-guide"
                  className="hover:text-emerald-200"
                >
                  Measurement Guide
                </Link>
              </li>

              <li>
                <Link href="/portfolio" className="hover:text-emerald-200">
                  Portfolio
                </Link>
              </li>

              <li>
                <Link href="/contact" className="hover:text-emerald-200">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">Contact</h3>

            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <Phone size={18} />
                <span>+234 800 000 0000</span>
              </div>

              <div className="flex items-center gap-3">
                <Mail size={18} />
                <span>hello@stitchcraft.com</span>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} />
                <span>Lagos, Nigeria</span>
              </div>
            </div>
          </div>

          {/* Social */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">Follow Us</h3>

            <div className="flex gap-4">
              <a
                href="#"
                className="rounded-full bg-white p-3 text-[var(--primary)] transition hover:scale-110"
              >
                <FaFacebookF size={20} />
              </a>

              <a
                href="#"
                className="rounded-full bg-white p-3 text-[var(--primary)] transition hover:scale-110"
              >
                <FaInstagram size={20} />
              </a>

              <a
                href="#"
                className="rounded-full bg-white p-3 text-[var(--primary)] transition hover:scale-110"
              >
                <FaXTwitter size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/20 pt-6 text-center text-sm text-white/80">
          © {new Date().getFullYear()} Stitch Craft. All rights reserved.
        </div>
      </div>
    </footer>
  );
}