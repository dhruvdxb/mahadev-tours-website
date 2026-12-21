"use client";

import { officeAddress, primary, secondary } from "@/lib/contact";
import SocialLinks from "./SocialLinks";
import type { Links } from "@/lib/site-links";
import Link from "next/link";
import BrandLogo from "./BrandLogo";
import { MapPin, Phone } from "lucide-react";

export default function Footer({links}:{links:Links}) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand text-card pt-10 pb-24 sm:pb-6 border-t border-background/10">
      <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-16 mb-10">
          
          {/* Column 1: Logo & Contact Info */}
          <div className="flex flex-col gap-3">
            <Link href="/" className="inline-block">
              <BrandLogo className="w-[190px] text-background" />
            </Link>

            <div className="flex flex-col gap-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-1 text-background" />
                <address className="not-italic text-pretty leading-snug text-xs sm:text-sm">
                  {officeAddress}
                </address>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0 text-background" />
                <div className="flex flex-col gap-1 text-xs sm:text-sm">
                  <a className="hover:underline" href={primary.href}>{primary.label}</a>
                  <a className="hover:underline" href={secondary.href}>{secondary.label}</a>
                </div>
              </div>
            </div>
            <SocialLinks links={links}/>
          </div>

          {/* Column 2: Explore (Quick Links) */}
          <div>
            <h3 className="text-lg font-bold text-primary-foreground mb-4">Explore</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-primary-foreground transition-colors underline-offset-4 hover:underline">Home</Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-primary-foreground transition-colors underline-offset-4 hover:underline">Tour Packages</Link>
              </li>
              <li>
                <Link href="/vehicles" className="hover:text-primary-foreground transition-colors underline-offset-4 hover:underline">Our Vehicles</Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-primary-foreground transition-colors underline-offset-4 hover:underline">Our Gallery</Link>
              </li>
              <li>
                <Link href="/blog" className="hover:underline">Blog</Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-primary-foreground transition-colors underline-offset-4 hover:underline">Reviews</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary-foreground transition-colors underline-offset-4 hover:underline">Contact Us</Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-primary-foreground transition-colors underline-offset-4 hover:underline">Terms & Conditions</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Newsletter */}
          <div>
            <h3 className="text-lg font-bold text-primary-foreground mb-4">Get Updates & more!</h3>
            <p className="text-sm mb-3">
              Subscribe to the free newsletter and stay up to date.
            </p>
            <form className="flex flex-col gap-2.5" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your Email"
                required
                className="w-full bg-black/20 border border-background/30 rounded-lg px-3.5 py-2 text-sm text-primary-foreground placeholder:text-background/90 focus:outline-none focus:ring-2 focus:ring-background transition-colors"
              />
              <button
                type="submit"
                className="w-full bg-background text-brand font-bold rounded-lg px-3.5 py-2 text-sm hover:bg-card transition-colors shadow-sm"
              >
                Subscribe
              </button>
            </form>
          </div>
          
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col">
          {/* Centered Copyright Line */}
          <div className="w-full flex items-center justify-center gap-4 text-xs mb-4">
            <div className="h-px bg-background/30 flex-grow"></div>
            <p className="whitespace-nowrap px-2 font-medium">
              &copy; {currentYear} Mahadev Tour & Travels
            </p>
            <div className="h-px bg-background/30 flex-grow"></div>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-xs font-medium">
            Made in India <span aria-hidden="true" className="text-sm">🇮🇳</span>
          </p>
        </div>

      </div>
    </footer>
  );
}
