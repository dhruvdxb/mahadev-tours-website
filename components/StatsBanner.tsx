"use client";

import { useEffect, useRef, useState } from "react";
import s from "./Home.module.css";

const stats = [
  { value: 1100, label: "Happy travellers" },
  { value: 100, label: "Tours completed" },
  { value: 10, label: "Years of experience" },
];
const number = new Intl.NumberFormat("en-IN");

export default function StatsBanner() {
  const banner = useRef<HTMLDListElement>(null);
  // Render the final totals for server HTML, reduced motion and older browsers.
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (!banner.current || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.25) {
        setProgress(0);
        return;
      }
      observer.disconnect();
      const start = performance.now();
      function count(now: number) {
        const elapsed = Math.max(0, Math.min(1, (now - start) / 1600));
        setProgress(1 - (1 - elapsed) ** 3);
        if (elapsed < 1) frame = requestAnimationFrame(count);
      }
      frame = requestAnimationFrame(count);
    }, { threshold: 0.25 });
    observer.observe(banner.current);
    function stop() {
      observer.disconnect();
      cancelAnimationFrame(frame);
    }
    function onMotionChange() {
      stop();
      setProgress(1);
    }
    motion.addEventListener("change", onMotionChange);
    return () => {
      stop();
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <dl ref={banner} className={`${s.wrap} grid grid-cols-3 gap-2 border-b border-teal-900/15 py-10 text-center md:py-14`}>
      {stats.map(({value, label}) => (
        <div className="flex flex-col-reverse justify-end gap-1" key={label}>
          <dt className="text-xs text-slate-600 sm:text-base">{label}</dt>
          <dd className="text-2xl font-semibold tracking-tight text-teal-800 tabular-nums sm:text-4xl">
            <span aria-hidden="true">{number.format(Math.floor(value * progress))}+</span>
            <span className="sr-only">{number.format(value)}+</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
