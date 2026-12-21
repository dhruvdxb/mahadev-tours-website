"use client";

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Heart, Images, Star, X } from "lucide-react";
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

function TravellerReviews({ reviews }: { reviews: Review[] }) {
  const [index, setIndex] = useState(0);
  const review = reviews[index % reviews.length];
  if (!review) return null;
  const move = (step: number) => setIndex((index + step + reviews.length) % reviews.length);
  return (
    <section className={s.reviews} aria-labelledby="reviews-title">
      <div className={`${s.wrap} ${s.story}`}>
        <div className={s.photo}>
          <Image src={review.image || "/banners/madhavpur.webp"} alt={review.tripName} fill
            unoptimized={review.image.startsWith("https://")} sizes="(max-width:800px) 90vw, 44vw" />
          <Link href="/gallery"><Images size={19} />View gallery</Link>
        </div>
        <div className={s.voice}>
          <h2 className={s.eyebrow} id="reviews-title">Traveller reviews</h2>
          <div aria-live="polite">
            <div className={s.stars} role="img" aria-label={`${review.rating} out of 5 stars`}>
              {Array.from({ length: review.rating }, (_, i) => <Star key={i} size={18} fill="currentColor" />)}
            </div>
            <blockquote>“{review.text}”</blockquote>
            <div className={s.byline}>
              <div><strong>{review.name}</strong><p>{review.tripName}</p></div>
              {reviews.length > 1 && (
                <div className={s.steps}>
                  <button aria-label="Previous review" onClick={() => move(-1)}><ChevronLeft /></button>
                  <button aria-label="Next review" onClick={() => move(1)}><ChevronRight /></button>
                </div>
              )}
            </div>
          </div>
          <Link href="/reviews" className={s.all}>All reviews</Link>
        </div>
      </div>
    </section>
  );
}

function HomeFooter({ openSaved }: { openSaved: () => void }) {
  return (
    <footer className={s.footer}>
      <div className={s.wrap}>
        <div className={s.columns}>
          <div>
            <Link href="/"><BrandLogo className="w-[184px]" /></Link>
            <p>Surat, Gujarat</p>
          </div>
          <div>
            <h3>Explore</h3>
            <Link href="/packages">Tour packages</Link>
            <Link href="/vehicles">Vehicles</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/reviews">Reviews</Link>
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

export default function Home({ catalogue, reviews, children }: {
  catalogue: Catalogue & { unavailable?: boolean }; reviews: Review[]; children: ReactNode;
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
        <TravellerReviews reviews={reviews} />
        {children}
      </main>
      <HomeFooter openSaved={openSaved} />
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
