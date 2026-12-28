"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, MapPin, Pause, Play, Sunrise } from "lucide-react";
import { useInView } from "framer-motion";
import s from "./Hero.module.css";

const slides = [
  ["bhimashankartemple", "Bhimashankar, Maharashtra", "78% 0%", "76%"],
  ["madhavpurbeach", "Madhavpur Beach, Gujarat", "77% 50%", "91%"],
  ["dagdusheth", "Dagdusheth Ganpati, Pune", "74% 31%", "86%"],
  ["sarangpur", "Sarangpur Hanuman, Gujarat", "76% 0%", "87%"],
  ["chotila", "Chotila, Gujarat", "77% 43%", "88%"],
  ["baglamukhi", "Baglamukhi, Nalkheda", "75% 0%", "89%"],
  ["wilsonhills", "Wilson Hills, Gujarat", "76% 21%", "84%"],
  ["statueofunity", "Statue of Unity, Gujarat", "69% 36%", "71%"],
  ["trimbakeshwar", "Trimbakeshwar, Maharashtra", "83% 0%", "84%"],
  ["saputara", "Saputara Lake, Gujarat", "76% 48%", "86%"],
];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const visible = useInView(ref);
  const [{ active, target, ready, failed }, setSlide] = useState({
    active: 0, target: 0, ready: new Set<number>(), failed: new Set<number>(),
  });
  const [playing, setPlaying] = useState(false);

  function adjacent(index: number, step: number) {
    for (let i = 1; i < slides.length; i++) {
      const candidate = (index + slides.length + i * step) % slides.length;
      if (!failed.has(candidate)) return candidate;
    }
    return index;
  }
  const next = adjacent(active, 1);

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
      setSlide(current => current.ready.has(next)
        ? { ...current, active: next, target: next } : current);
    }, 3800);
    return () => clearInterval(timer);
  }, [visible, playing, next]);

  function choose(index: number) {
    setPlaying(false);
    setSlide(current => ({
      ...current, target: index, active: current.ready.has(index) ? index : current.active,
    }));
  }

  // Keep the previous scene visible while a selected image is decoding.
  function markReady(index: number) {
    setSlide(current => ({
      ...current,
      ready: new Set(current.ready).add(index),
      active: index === current.target || current.failed.has(current.active) ? index : current.active,
    }));
  }

  function markFailed(index: number) {
    setSlide(current => {
      const fallback = current.ready.values().next().value ?? current.active;
      const active = current.active === index ? fallback : current.active;
      return {
        ...current, active, target: current.target === index ? active : current.target,
        failed: new Set(current.failed).add(index),
      };
    });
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
        if (Math.abs(dx) > Math.max(55, 1.5 * Math.abs(dy))) choose(adjacent(target, dx < 0 ? 1 : -1));
        touch.current = null;
      }}>
      <div className={s.scenery} aria-hidden="true">
        {slides.map(([name, , position, phone], index) => {
          // Warm only the next image and keep decoded slides mounted for the crossfade.
          if (index !== active && index !== target && index !== next && !ready.has(index)) return null;
          const portrait = name === "dagdusheth" || name === "sarangpur";
          return (
            <div key={name} className={portrait ? `${s.slide} ${s.portrait}` : s.slide} data-active={index === active}
              style={{ "--position": position, "--phone": phone } as CSSProperties}>
              <Image src={`/banners/${name}.webp`} alt="" fill sizes="100vw" unoptimized
                preload={index === 0} onLoad={() => markReady(index)} onError={() => markFailed(index)} />
            </div>
          );
        })}
      </div>
      <div className={s.intro}>
        <div className={s.kicker}><Sunrise size={32} strokeWidth={1.6} />Group tours from Surat</div>
        <h1>Every journey,<br /><em>a blessing.</em></h1>
        <p>From temple towns to hidden waterfalls, explore India with family and friends.</p>
      </div>
      <div className={s.controls}>
        <div className={s.pips} role="group" aria-label="Choose a destination photo">
          {slides.map(([name, label], i) => (
            <button key={name} aria-label={label} disabled={failed.has(i)} aria-pressed={active === i} onClick={() => choose(i)}><span /></button>
          ))}
        </div>
        <button className={s.toggle} aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <span className={s.place}><MapPin size={17} />{slides[active][1]}</span>
        <button className={s.step} aria-label="Previous destination" onClick={() => choose(adjacent(target, -1))}><ChevronLeft size={21} /></button>
        <button className={s.step} aria-label="Next destination" onClick={() => choose(adjacent(target, 1))}><ChevronRight size={21} /></button>
      </div>
    </section>
  );
}
