"use client";
import Link from "next/link";
import SocialLinks from "./SocialLinks";
import type { Links } from "@/lib/site-links";
import { officeAddress, primary, secondary, whatsapp } from "@/lib/contact";
import BrandLogo from "./BrandLogo";
import WhatsAppIcon from "./WhatsAppIcon";
import s from "./Home.module.css";

export default function Footer({ openSaved, links }: { links: Links; openSaved?: () => void }) {
  return (
    <footer className={s.footer}>
      <div className={s.wrap}>
        <div className={s.columns}>
          <div>
            <Link href="/" aria-label="Mahadev Tour & Travels — Home"><BrandLogo className="w-[178px]" /></Link>
            <SocialLinks links={links} />
          </div>
          <div>
            <h3>Explore</h3>
            <div className={s.explore}>
              <Link href="/packages">Tour packages</Link>
              <Link href="/vehicles">Vehicles</Link>
              <Link href="/gallery">Gallery</Link>
              <Link href="/reviews">Reviews</Link>
              <Link href="/blog">Blog</Link>
              <Link href="/about">About us</Link>
              <Link href="/faq">FAQs</Link>
              {openSaved ? <button onClick={openSaved} aria-haspopup="dialog">Saved tours</button> : <Link href="/#saved-tours">Saved tours</Link>}
            </div>
          </div>
          <div>
            <h3>Visit us</h3>
            <address className="not-italic">{officeAddress}</address>
            <Link href="/contact">Contact us</Link>
          </div>
          <div>
            <h3>Plan a trip</h3>
            <a href={primary.href}>{primary.label}</a>
            <a href={secondary.href}>{secondary.label}</a>
            <a className={s.chat} href={whatsapp}><WhatsAppIcon size={20} />WhatsApp us</a>
          </div>
        </div>
      </div>
      <div className={s.legal}>
        <div className={`${s.wrap} ${s.base} ${openSaved ? "" : s.withContact}`}>
          <span>© {new Date().getFullYear()} Mahadev Tour &amp; Travels. All rights reserved.</span>
          <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  );
}

