"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, MapPin, Pause, Play, Sunrise } from "lucide-react";
import { useInView } from "framer-motion";
import s from "./Hero.module.css";

const slides = [
  ["somnath", "Somnath Temple, Gujarat", "64% 0%", "86%"],
  ["omkareshwar", "Omkareshwar, Madhya Pradesh", "10% 16%", "20%"],
  ["ellora", "Ellora Caves, Maharashtra", "70% 22%", "69%"],
  ["pushkar", "Pushkar Lake, Rajasthan", "45% 34%", "32%"],
  ["madhavpur", "Madhavpur Beach, Gujarat", "78% 73%", "73%"],
  ["bhimashankar", "Bhimashankar, Maharashtra", "78% 35%", "79%"],
];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const visible = useInView(ref);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const loaded = useRef(new Set<number>());

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!visible || !playing) return;
    const timer = setInterval(() => {
      if (document.hidden || document.querySelector("dialog[open]")) return;
      setActive(current => {
        for (let step = 1; step < slides.length; step++) {
          const next = (current + step) % slides.length;
          if (loaded.current.has(next)) return next;
        }
        return current;
      });
    }, 3800);
    return () => clearInterval(timer);
  }, [visible, playing]);

  function choose(index: number) {
    setPlaying(false);
    setActive((index + slides.length) % slides.length);
  }

  return (
    <section ref={ref} className={s.scene} aria-label="Destinations from Surat"
      onTouchStart={e => {
        const point = e.touches[0];
        touch.current = { x: point.clientX, y: point.clientY };
      }}
      onTouchEnd={e => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > Math.max(55, 1.5 * Math.abs(dy))) choose(active + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}>
      <div className={s.scenery} aria-hidden="true">
        {slides.map(([name, , position, phone], index) => (
          <div key={name} className={s.slide} data-active={index === active}
            style={{ "--position": position, "--phone": phone } as CSSProperties}>
            <Image src={`/banners/${name}.webp`} alt="" fill sizes="100vw" unoptimized
              preload={index === 0} onLoad={() => loaded.current.add(index)} />
          </div>
        ))}
      </div>
      <div className={s.intro}>
        <div className={s.kicker}><Sunrise size={32} strokeWidth={1.6} />Group tours from Surat</div>
        <h1>Every journey,<br /><em>a blessing.</em></h1>
        <p>From temple towns to hidden waterfalls, explore India with family and friends.</p>
      </div>
      <div className={s.controls}>
        <div className={s.pips} role="group" aria-label="Choose a destination photo">
          {slides.map(([name, label], i) => (
            <button key={name} aria-label={label} aria-pressed={active === i} onClick={() => choose(i)}><span /></button>
          ))}
        </div>
        <button className={s.toggle} aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <span className={s.place}><MapPin size={17} />{slides[active][1]}</span>
        <button className={s.step} aria-label="Previous destination" onClick={() => choose(active - 1)}><ChevronLeft size={21} /></button>
        <button className={s.step} aria-label="Next destination" onClick={() => choose(active + 1)}><ChevronRight size={21} /></button>
      </div>
    </section>
  );
}
