"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { sponsorsFor, type Placement, type Sponsor } from "@/lib/sponsors";
import styles from "./SponsorBanner.module.css";

const SponsorContext = createContext<Sponsor[]>([]);

export function SponsorProvider({ initial, children }: { initial: Sponsor[]; children: ReactNode }) {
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
  return <SponsorContext.Provider value={items}>{children}</SponsorContext.Provider>;
}

export default function SponsorBanner({ slot }: { slot: Placement }) {
  const items = useContext(SponsorContext);
  const path = usePathname();
  const choices = sponsorsFor(items, slot, path);
  if (!choices.length) return null;
  return <Rotation key={JSON.stringify(choices)} choices={choices} slot={slot}/>;
}

function Rotation({ choices, slot }: { choices: Sponsor[]; slot: Placement }) {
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
    <aside id={`sponsor-${slot}`} ref={panel} className={styles.panel} aria-label="Sponsored" data-placement={slot}>
      <div className={styles.card}>
        <a className={styles.link} href={item.url} target="_blank" rel="sponsored noopener noreferrer">
          <picture key={item.desktop} className={styles.banner}>
            {item.mobile && !failed.includes(item.mobile) && <source media="(max-width: 640px)" srcSet={item.mobile}/>}
            {/* The admin already supplies optimised WebP artwork in two formats. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.desktop} alt={item.alt} loading="lazy" decoding="async"
              onError={e => {
                const failedUrl = e.currentTarget.currentSrc === item.mobile ? item.mobile : item.desktop;
                setFailed(list => [...list, failedUrl]);
              }}/>
          </picture>
          <span className={styles.copy}>
            <span className={styles.label}>Sponsored</span>
            <strong>{item.advertiser}</strong>
            <span className={styles.action}>{new URL(item.url).hostname === "wa.me" ? "Chat on WhatsApp" : "Visit website"}</span>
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
