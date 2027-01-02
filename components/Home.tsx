"use client";

import { SponsoredItems, SponsorLayout } from "@/components/SponsorBanner";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { homeSections, type HomeSection } from "@/lib/sponsors";
import Reviews from "./Reviews";
import Footer from "./Footer";
import type { Links } from "@/lib/site-links";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import type { Catalogue } from "@/lib/tour-feed";
import type { Review } from "@/lib/showcase";
import { parseSaved, popularTours, tourResults, type Filters } from "@/lib/home-tours";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Packages from "./Packages";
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

export default function Home({ catalogue, reviews, links, sections, children }: {
  catalogue: Catalogue & { unavailable?: boolean }; reviews: Review[]; links: Links; children: ReactNode;
  sections: Record<Exclude<HomeSection, "packages" | "reviews">, ReactNode>;
}) {
  const [search, setSearch] = useState<Filters | null>(null);
  const tours = search ? tourResults(catalogue.packages, search) : popularTours(catalogue.packages, catalogue.featured);
  const dialog = useRef<HTMLDialogElement>(null);
  const ids = parseSaved(useSyncExternalStore(subscribe, readSaved, () => null));
  const saved = catalogue.packages.filter(t => ids.includes(t.id));
  // Build both the cards and their stable booking keys from the same visible list.
  const content = {
    packages: <Packages tourPackages={catalogue.packages} tours={tours} search={search} setSearch={setSearch}
      unavailable={catalogue.unavailable} saved={ids} toggle={toggle} />,
    reviews: reviews.length > 0 && <Reviews home reviews={reviews} />,
    ...sections,
  };
  const visible = homeSections.filter(id => content[id]);
  const openSaved = () => dialog.current?.showModal();

  useEffect(() => {
    if (window.location.hash === "#saved-tours") dialog.current?.showModal();
  }, []);

  return (
    <>
      <a className={s.skip} href="#tours">Skip to tours</a>
      <Navbar home={{ savedCount: saved.length, openSaved }} />
      <main>
        <Hero />
        <SponsorLayout>
          <SponsoredItems slot="home" sectionIds={visible}>
            {visible.map(id => <Fragment key={id}>{content[id]}</Fragment>)}
            {children}
          </SponsoredItems>
        </SponsorLayout>
      </main>
      <Footer links={links} openSaved={openSaved} />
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
