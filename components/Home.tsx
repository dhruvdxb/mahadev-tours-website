"use client";

import { useRef, useSyncExternalStore, type ReactNode } from "react";
import Reviews from "./Reviews";
import SocialLinks from "./SocialLinks";
import type { Links } from "@/lib/site-links";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import type { Catalogue } from "@/lib/tour-feed";
import type { Review } from "@/lib/showcase";
import { officeAddress, primary, secondary, whatsapp } from "@/lib/contact";
import { parseSaved } from "@/lib/home-tours";
import Navbar from "./Navbar";
import BrandLogo from "./BrandLogo";
import Hero from "./Hero";
import Packages from "./Packages";
import WhatsAppIcon from "./WhatsAppIcon";
import s from "./Home.module.css";

const storageKey = "mahadev.savedTours";
const changed = "mahadev:savedTours";
let memory: string | null = null;

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(changed, update);
  };
}

function readSaved() {
  if (memory !== null) return memory;
  try { return localStorage.getItem(storageKey); } catch { return null; }
}

function toggle(id: number) {
  const next = new Set(parseSaved(readSaved()));
  if (next.has(id)) next.delete(id);
  else next.add(id);
  const value = JSON.stringify([...next]);
  try {
    localStorage.setItem(storageKey, value);
    memory = null;
  } catch {
    memory = value;
  }
  window.dispatchEvent(new Event(changed));
}

function HomeFooter({ openSaved, links }: { links: Links; openSaved: () => void }) {
  return (
    <footer className={s.footer}>
      <div className={s.wrap}>
        <div className={s.columns}>
          <div>
            <Link href="/"><BrandLogo className="w-[184px]" /></Link>
            <p>Surat, Gujarat</p>
            <SocialLinks links={links} />
          </div>
          <div>
            <h3>Explore</h3>
            <Link href="/packages">Tour packages</Link>
            <Link href="/vehicles">Vehicles</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/reviews">Reviews</Link>
            <Link href="/blog">Blog</Link>
            <button onClick={openSaved} aria-haspopup="dialog">Saved tours</button>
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
        <div className={s.base}>
          <span>© {new Date().getFullYear()} Mahadev Tour &amp; Travels</span>
          <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  );
}

export default function Home({ catalogue, reviews, links, children }: {
  catalogue: Catalogue & { unavailable?: boolean }; reviews: Review[]; links: Links; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const ids = parseSaved(useSyncExternalStore(subscribe, readSaved, () => null));
  const saved = catalogue.packages.filter(t => ids.includes(t.id));
  const openSaved = () => dialog.current?.showModal();

  return (
    <>
      <a className={s.skip} href="#tours">Skip to tours</a>
      <Navbar home={{ savedCount: saved.length, openSaved }} />
      <main>
        <Hero />
        <Packages tourPackages={catalogue.packages} featured={catalogue.featured}
          unavailable={catalogue.unavailable} saved={ids} toggle={toggle} />
        <Reviews home reviews={reviews} />
        {children}
      </main>
      <HomeFooter links={links} openSaved={openSaved} />
      <dialog ref={dialog} className={s.saved} aria-labelledby="saved-title"
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div>
          <div className={s.headline}>
            <h2 id="saved-title">Saved tours</h2>
            <button aria-label="Close saved tours" onClick={() => dialog.current?.close()}><X /></button>
          </div>
          {catalogue.unavailable ? <p>We couldn’t load your saved tours. Please try again later.</p>
            : saved.length === 0 ? <p>Tap the heart on a tour to save it on this device.</p>
            : saved.map(t => (
              <div key={t.id} className={s.savedRow}>
                <Link href={`/packages/${t.id}`} onClick={() => dialog.current?.close()}>
                  <strong>{t.title}</strong>
                  <span>{t.duration} · From ₹{t.price.startingFrom.toLocaleString("en-IN")}</span>
                </Link>
                <button aria-label={`Remove ${t.title}`} onClick={() => toggle(t.id)}>
                  <Heart fill="currentColor" size={20} />
                </button>
              </div>
            ))}
          <a className={s.action} href="#tours" onClick={() => dialog.current?.close()}>Browse tours</a>
        </div>
      </dialog>
    </>
  );
}
