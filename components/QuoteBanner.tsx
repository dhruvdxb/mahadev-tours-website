"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Quote } from "@/lib/quotes";
import { Noto_Sans_Gujarati } from "next/font/google";
import { Pause, Play } from "lucide-react";
import styles from "./Navigation.module.css";

const gujarati = Noto_Sans_Gujarati({
  subsets: ["gujarati"],
  weight: "500",
  display: "swap",
});

const QuoteContext = createContext<Quote[]>([]);

export function QuoteProvider({ quotes, children }: { quotes: Quote[]; children: ReactNode }) {
  return <QuoteContext.Provider value={quotes}>{children}</QuoteContext.Provider>;
}

export default function QuoteBanner() {
  const quotes = useContext(QuoteContext);
  const firstGroup = useRef<HTMLUListElement>(null);
  // Keep a readable pace when the editor changes the number or length of quotes.
  useEffect(() => {
    const group = firstGroup.current;
    if (!group || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      group.parentElement?.style.setProperty("--quote-width", String(entry.contentRect.width));
    });
    observer.observe(group);
    return () => observer.disconnect();
  }, []);

  const [paused, setPaused] = useState(false);
  const ToggleIcon = paused ? Play : Pause;

  return (
    <aside aria-label="Travel thoughts" className={styles.banner}>
      <div className={styles.marquee} data-paused={paused}>
        {/* Repeating identical groups keeps wide screens covered throughout the loop. */}
        {[0, 1, 2, 3].map(copy => (
          <ul key={copy} ref={copy === 0 ? firstGroup : null} className={styles.quotes} aria-hidden={copy !== 0}>
            {quotes.map(({ lang, text }, index) => (
              <li key={index} lang={lang} className={lang === "gu" ? gujarati.className : undefined}>
                {text}
              </li>
            ))}
          </ul>
        ))}
      </div>
      <button type="button" className={styles.toggle}
        aria-label={paused ? "Resume scrolling quotes" : "Pause scrolling quotes"}
        onClick={() => setPaused(value => !value)}>
        <ToggleIcon size={14} fill="currentColor" aria-hidden="true" />
      </button>
    </aside>
  );
}
