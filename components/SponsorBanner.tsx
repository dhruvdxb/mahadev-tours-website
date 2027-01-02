"use client";

import { Children, createContext, Fragment, isValidElement, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import { sponsorCallHref, adChoices, inlinePlan, edgeAdsFor, placementFor, slots, type AdLayout, type HomeSection, type Placement, type Side, type Sponsor } from "@/lib/sponsors";
import styles from "./SponsorBanner.module.css";

type DisplayAd = Sponsor & { sample?: string };
const SponsorContext = createContext<{items: DisplayAd[]; layout: AdLayout}>({ items: [], layout: "wide" });
const wideQuery = "(min-width: 1280px) and (min-height: 680px)";
const mobileQuery = "(width < 768px)";
function getLayout(): AdLayout {
  if (window.matchMedia(mobileQuery).matches) return "mobile";
  return window.matchMedia(wideQuery).matches ? "wide" : "compact";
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
  const layout = useSyncExternalStore<AdLayout>(subscribe, getLayout, () => "wide");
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
    <SponsorGroup slot={slot} side="left" />
    <div className={styles.content}>
      <SponsorEdge slot={slot} edge="top" />
      {children}
      <SponsorEdge slot={slot} edge="bottom" />
    </div>
    <SponsorGroup slot={slot} side="right" />
  </div>;
}

function SponsorEdge({slot, edge}: {slot: Placement; edge: "top" | "bottom"}) {
  const {items} = useContext(SponsorContext);
  const ads = edgeAdsFor(items, slot, usePathname(), edge);
  if (!ads.length) return null;
  return <aside className={styles.panel} aria-label="Sponsored" data-placement={slot} data-edge={edge}>
    {ads.map((ad, index) => <SponsorCard key={JSON.stringify([ad.desktop, ad.mobile, ad.url, index])} item={ad} />)}
  </aside>;
}

export function SponsoredItems({ slot, children, packageIds, sectionIds }: {
  slot: Placement; children: ReactNode; packageIds?: number[]; sectionIds?: HomeSection[];
}) {
  const { items, layout } = useContext(SponsorContext);
  const path = usePathname();
  const cards = Children.toArray(children);
  const ads = inlinePlan(items, slot, path, layout, cards.length, slot === "home" ? sectionIds : packageIds);
  return cards.map((card, i) => {
    const group = ads.get(i + 1);
    return <Fragment key={isValidElement(card) ? card.key ?? i : i}>
      {card}
      {group && <aside id={`sponsor-${slot}-${i + 1}`} className={styles.panel}
        aria-label="Sponsored" data-placement={slot} data-inline-ad="">
        {group.map((ad, index) => <SponsorCard key={JSON.stringify([ad.desktop, ad.mobile, ad.url, index])} item={ad} />)}
      </aside>}
    </Fragment>;
  });
}

function SponsorGroup({ slot, side }: { slot: Placement; side: Side }) {
  const { items, layout } = useContext(SponsorContext);
  const path = usePathname();
  const choices = adChoices(items, slot, path, layout === "wide", side);
  if (!choices.length) return null;
  return (
    <aside id={`sponsor-${slot}-${side}`} data-side={side} className={styles.panel}
      aria-label={`Sponsored, ${side} sidebar`} data-placement={slot}>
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
  const call = sponsorCallHref(item);
  const callOnly = item.url.startsWith("tel:");
  const label = item.sample
    ? (item.position === "left" ? "View tours" : "View vehicles")
    : new URL(item.url).hostname === "wa.me" ? (side || call ? "WhatsApp" : "Chat on WhatsApp") : "Visit website";
  return (
    <div className={styles.card}>
      <div className={styles.link} data-sample={item.sample ? "true" : undefined} data-dual={call && !callOnly ? "" : undefined}>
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
          <span className={styles.actions}>
            {!callOnly && <a className={styles.action} data-primary="" href={item.url}
              aria-label={label + " – " + item.advertiser}
              target="_blank" rel="sponsored noopener noreferrer">{label}</a>}
            {call && <a className={styles.action} data-primary={callOnly ? "" : undefined}
              href={call} rel="sponsored" aria-label={"Call now – " + item.advertiser + " " + call.slice(4)}>
              <Phone size={15} aria-hidden="true" />Call now
            </a>}
          </span>
        </span>
      </div>
    </div>
  );
}
