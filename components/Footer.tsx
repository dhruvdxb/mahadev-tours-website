"use client";

import { primary, secondary } from "@/lib/contact";
import Link from "next/link";
import BrandLogo from "./BrandLogo";
import { MapPin, Phone } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-footer text-foreground pt-10 pb-6 border-t border-border">
      <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-16 mb-10">
          
          {/* Column 1: Logo & Contact Info */}
          <div className="flex flex-col gap-3">
            <Link href="/" className="inline-block">
              <BrandLogo className="w-[190px] text-foreground" />
            </Link>

            <div className="flex flex-col gap-2.5 text-sm text-muted-foreground">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-1 text-primary" />
                <p className="leading-snug text-xs sm:text-sm">
                  SHOP NO. 2, MAHADEV TOUR AND TRAVELS,<br />
                  Darshan Society, Palanpur Jakatnaka - Canal Road<br />
                  Surat, Gujarat
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0 text-primary" />
                <div className="flex flex-col gap-1 text-xs sm:text-sm">
                  <a className="hover:underline" href={primary.href}>{primary.label}</a>
                  <a className="hover:underline" href={secondary.href}>{secondary.label} · Ajay Patel</a>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Explore (Quick Links) */}
          <div>
            <h3 className="text-lg font-bold text-foreground mb-4">Explore</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary-dark transition-colors underline-offset-4 hover:underline">Home</Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-primary-dark transition-colors underline-offset-4 hover:underline">Tour Packages</Link>
              </li>
              <li>
                <Link href="/vehicles" className="hover:text-primary-dark transition-colors underline-offset-4 hover:underline">Our Vehicles</Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-primary-dark transition-colors underline-offset-4 hover:underline">Reviews</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary-dark transition-colors underline-offset-4 hover:underline">Contact Us</Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary-dark transition-colors underline-offset-4 hover:underline">Terms & Conditions</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Newsletter */}
          <div>
            <h3 className="text-lg font-bold text-foreground mb-4">Get Updates & more!</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Subscribe to the free newsletter and stay up to date.
            </p>
            <form className="flex flex-col gap-2.5" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your Email"
                required
                className="w-full bg-card border border-primary/50 rounded-lg px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
              />
              <button
                type="submit"
                className="w-full bg-primary text-primary-foreground font-bold rounded-lg px-3.5 py-2 text-sm hover:bg-primary-dark transition-colors shadow-sm"
              >
                Subscribe
              </button>
            </form>
          </div>
          
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col">
          {/* Centered Copyright Line */}
          <div className="w-full flex items-center justify-center gap-4 text-xs text-muted-foreground mb-4">
            <div className="h-px bg-foreground/20 flex-grow"></div>
            <p className="whitespace-nowrap px-2 font-medium">
              &copy; {currentYear} Mahadev Tour & Travels
            </p>
            <div className="h-px bg-foreground/20 flex-grow"></div>
          </div>

          {/* Made with love right aligned */}
          <div className="w-full flex justify-end text-xs text-muted-foreground font-medium">
            <p className="flex items-center gap-1.5">
              Made with in India <span className="text-red-400 text-sm"></span>  <span className="text-sm">🇮🇳</span>
            </p>
          </div>
        </div>

      </div>
    </footer>
  );
}
