"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { adChoices, placementFor, slots, type Placement, type Side, type Sponsor } from "@/lib/sponsors";
import styles from "./SponsorBanner.module.css";

type DisplayAd = Sponsor & { sample?: string };
const SponsorContext = createContext<{items: DisplayAd[]; wide: boolean}>({ items: [], wide: false });
const wideQuery = "(min-width: 1280px) and (min-height: 680px)";
const isWide = () => window.matchMedia(wideQuery).matches;
function subscribe(change: () => void) {
  const query = window.matchMedia(wideQuery);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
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
  const wide = useSyncExternalStore(subscribe, isWide, () => true);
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
  return <SponsorContext.Provider value={{items: preview ? [...samples, ...items] : items, wide}}>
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

type PlacementProps = { slot: Placement; side?: Side };
export default function SponsorBanner({ slot, side }: PlacementProps) {
  const {items, wide} = useContext(SponsorContext);
  const path = usePathname();
  const choices = adChoices(items, slot, path, wide, side);
  if (!choices.length) return null;
  return <Rotation key={JSON.stringify(choices)} choices={choices} slot={slot} side={side}/>;
}

function Rotation({ choices, slot, side }: PlacementProps & { choices: DisplayAd[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const panel = useRef<HTMLElement>(null);
  const available = choices.filter(sponsor => !failed.includes(sponsor.desktop));
  const count = available.length;
  const current = count ? index % count : 0;
  const item = available[current];

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(() => {
      const element = panel.current;
      if (!element || document.hidden || element.matches(":hover, :focus-within") ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = element.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) setIndex(i => (i + 1) % count);
    }, 8000);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (!item) return null;
  return (
    <aside id={`sponsor-${slot}${side ? "-" + side : ""}`} data-side={side} ref={panel} className={styles.panel} aria-label={side ? `Sponsored, ${side} sidebar` : "Sponsored"} data-placement={slot}>
      <div className={styles.card}>
        <a className={styles.link} data-sample={item.sample ? "true" : undefined} href={item.url} target="_blank" rel="sponsored noopener noreferrer">
          <picture key={item.desktop} className={styles.banner}>
            {item.mobile && !failed.includes(item.mobile) && <source media={item.position && !side ? "all" : "(max-width: 640px)"} srcSet={item.mobile}/>}
            {/* The admin already supplies optimised WebP artwork in two formats. */}
            <img src={item.desktop} alt={item.alt} loading="lazy" decoding="async"
              onError={e => {
                const failedUrl = e.currentTarget.currentSrc === item.mobile ? item.mobile : item.desktop;
                setFailed(list => [...list, failedUrl]);
              }}/>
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
        {count > 1 && <div className={styles.controls}>
          <button type="button" aria-label="Previous sponsor" onClick={() => setIndex((current + count - 1) % count)}><ChevronLeft/></button>
          <span>{current + 1} / {count}</span>
          <button type="button" aria-label="Next sponsor" onClick={() => setIndex((current + 1) % count)}><ChevronRight/></button>
          <button type="button" className={styles.pause} aria-label={paused ? "Resume rotation" : "Pause rotation"}
            onClick={() => setPaused(p => !p)}>{paused ? <Play/> : <Pause/>}</button>
        </div>}
      </div>
    </aside>
  );
}
