"use client";

import { useState } from "react";
import { Noto_Sans_Gujarati } from "next/font/google";
import { Pause, Play } from "lucide-react";
import styles from "./Navigation.module.css";

const gujarati = Noto_Sans_Gujarati({
  subsets: ["gujarati"],
  weight: "500",
  display: "swap",
});

const quotes = [
  { lang: "en", text: "Time has no time to give you time once again..." },
  { lang: "gu", text: "સમય પાસે એટલો સમય નથી કે એ ફરી તમને સમય આપે..." },
  { lang: "gu", text: "જિંદગીને જાણવા કરતાં માણવાનું રાખો તો વધુ ખુશ રહેશો ..." },
  { lang: "en", text: "If you focus on enjoying life rather than just trying to figure it out, you will be much happier." },
];

export default function QuoteBanner() {
  const [paused, setPaused] = useState(false);
  const ToggleIcon = paused ? Play : Pause;

  return (
    <aside aria-label="Travel thoughts" className={styles.banner}>
      <div className={styles.marquee} data-paused={paused}>
        {/* Repeating identical groups keeps wide screens covered throughout the loop. */}
        {[0, 1, 2, 3].map(copy => (
          <ul key={copy} className={styles.quotes} aria-hidden={copy !== 0}>
            {quotes.map(({ lang, text }) => (
              <li key={text} lang={lang} className={lang === "gu" ? gujarati.className : undefined}>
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
