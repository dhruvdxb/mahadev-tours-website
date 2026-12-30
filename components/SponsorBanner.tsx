"use client";

import { Children, createContext, Fragment, isValidElement, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { adChoices, mobileAdsFor, placementFor, slots, type Placement, type Side, type Sponsor } from "@/lib/sponsors";
import styles from "./SponsorBanner.module.css";

type DisplayAd = Sponsor & { sample?: string };
type Layout = "mobile" | "inline" | "wide";
const SponsorContext = createContext<{items: DisplayAd[]; layout: Layout}>({ items: [], layout: "wide" });
const wideQuery = "(min-width: 1280px) and (min-height: 680px)";
const mobileQuery = "(width < 768px)";
function getLayout(): Layout {
  if (window.matchMedia(mobileQuery).matches) return "mobile";
  return window.matchMedia(wideQuery).matches ? "wide" : "inline";
}
function subscribe(change: () => void) {
  const queries = [window.matchMedia(wideQuery), window.matchMedia(mobileQuery)];
  queries.forEach(query => query.addEventListener("change", change));
  return () => queries.forEach(query => query.removeEventListener("change", change));
}

// Only the review branch opts into these local examples. They never enter the campaign feed.
const samples: DisplayAd[] = [
  { position: "left", advertiser: "Madhavpur", sample: "Escape to the coast", alt: "Waves at Madhavpur Beach",
    desktop: "/banners/madhavpurbeach.webp", url: "/packages", mobile: "", placements: [...slots], expiresAt: Infinity },
  { position: "right", advertiser: "Saputara", sample: "Drive to the hills", alt: "Saputara Lake",
    desktop: "/banners/saputara.webp", url: "/vehicles", mobile: "", placements: [...slots], expiresAt: Infinity },
];

export function SponsorProvider({ initial, preview, children }: {
  initial: Sponsor[]; preview: boolean; children: ReactNode;
}) {
  const layout = useSyncExternalStore<Layout>(subscribe, getLayout, () => "wide");
  const [items, setItems] = useState(initial);

  // App Router layouts can stay mounted across page changes. Refresh active ads
  // even on a long visit and drop expired banners at midnight in India.
  useEffect(() => {
    let request: AbortController | undefined;
    let disposed = false;
    let refreshing = false;
    async function refresh() {
      if (document.hidden || refreshing) return;
      refreshing = true;
      request = new AbortController();
      const timer = window.setTimeout(() => request?.abort(), 6000);
      try {
        const res = await fetch("/api/partners", {
          cache: "no-store", credentials: "omit", redirect: "error",
          signal: request.signal,
        });
        const rows = res.ok ? await res.json() : [];
        if (!disposed) setItems(Array.isArray(rows) ? rows : []);
      } catch {
        if (!disposed) setItems([]);
      } finally {
        clearTimeout(timer);
        refreshing = false;
      }
    }
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    const restore = (event: PageTransitionEvent) => { if (event.persisted) void refresh(); };
    window.addEventListener("pageshow", restore);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", restore);
      disposed = true;
      request?.abort();
    };
  }, []);
  useEffect(() => {
    if (!items.length) return;
    const next = Math.min(...items.map(item => item.expiresAt));
    const remaining = next - Date.now();
    if (remaining > 2_147_483_647) return;
    const timer = window.setTimeout(() => setItems(rows => rows.filter(row => row.expiresAt > Date.now())), Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [items]);
  return <SponsorContext.Provider value={{items: preview ? [...samples, ...items] : items, layout}}>
    {children}
  </SponsorContext.Provider>;
}

export function SponsorLayout({ children }: { children: ReactNode }) {
  const slot = placementFor(usePathname());
  if (!slot) return children;
  return <div className={styles.layout}>
    <SponsorBanner slot={slot} side="left" />
    <div className={styles.content}>{children}</div>
    <SponsorBanner slot={slot} side="right" />
  </div>;
}

// Server-rendered homepage sections share the number of cards already shown
// by the interactive tour search and the featured reviews carousel.
export const HomeAdOffset = createContext(0);

export function SponsoredItems({ slot, children, start = 0, groupAfter }: {
  slot: Placement;
  children: ReactNode;
  start?: number;
  // Keep an existing non-mobile group inside the list (e.g. after two tours).
  groupAfter?: number;
}) {
  const { items, layout } = useContext(SponsorContext);
  const path = usePathname();
  const homeOffset = useContext(HomeAdOffset);
  const offset = start + (slot === "home" ? homeOffset : 0);
  const cards = Children.toArray(children);
  const ads = layout === "mobile" ? mobileAdsFor(items, slot, path, cards.length, offset) : [];
  return cards.map((card, i) => {
    const ad = ads[i];
    return <Fragment key={isValidElement(card) ? card.key ?? i : i}>
      {card}
      {ad && <aside id={`sponsor-${slot}-${offset + i + 1}`} className={styles.panel}
        aria-label="Sponsored" data-placement={slot} data-mobile-ad="">
        <SponsorCard key={JSON.stringify([ad.desktop, ad.mobile, ad.url])} item={ad} />
      </aside>}
      {groupAfter !== undefined && i + 1 === Math.min(groupAfter, cards.length) && <SponsorBanner slot={slot} />}
    </Fragment>;
  });
}

type PlacementProps = { slot: Placement; side?: Side };
export default function SponsorBanner({ slot, side }: PlacementProps) {
  const {items, layout} = useContext(SponsorContext);
  const path = usePathname();
  if (layout === "mobile") return null;
  const choices = adChoices(items, slot, path, layout === "wide", side);
  if (!choices.length) return null;
  return (
    <aside id={`sponsor-${slot}${side ? "-" + side : ""}`} data-side={side} className={styles.panel}
      aria-label={side ? `Sponsored, ${side} sidebar` : "Sponsored"} data-placement={slot}>
      {choices.map((item, index) => (
        <SponsorCard key={JSON.stringify([item.desktop, item.mobile, item.url, index])} item={item} side={side} />
      ))}
    </aside>
  );
}

// A broken image or fallback belongs only to this campaign.
function SponsorCard({ item, side }: { item: DisplayAd; side?: Side }) {
  const [failed, setFailed] = useState<"mobile" | "desktop" | null>(null);
  if (failed === "desktop") return null;
  return (
    <div className={styles.card}>
      <a className={styles.link} data-sample={item.sample ? "true" : undefined} href={item.url} target="_blank" rel="sponsored noopener noreferrer">
        <picture className={styles.banner}>
          {item.mobile && !failed && <source media={item.position && !side ? "all" : "(max-width: 640px)"} srcSet={item.mobile}/>}
          {/* The admin already supplies optimised WebP artwork in two formats. */}
          <img src={item.desktop} alt={item.alt} loading="lazy" decoding="async"
            onError={e => setFailed(item.mobile && e.currentTarget.currentSrc === item.mobile ? "mobile" : "desktop")}/>
        </picture>
        <span className={styles.copy}>
          <span className={styles.label}>{item.sample ? "Sample ad" : "Sponsored"}</span>
          {item.sample && <span className={styles.location}>{item.advertiser}</span>}
          <strong>{item.sample || item.advertiser}</strong>
          <span className={styles.action}>{item.sample
            ? (item.position === "left" ? "View tours" : "View vehicles")
            : new URL(item.url).hostname === "wa.me" ? (side ? "WhatsApp" : "Chat on WhatsApp") : "Visit website"}</span>
        </span>
      </a>
    </div>
  );
}
