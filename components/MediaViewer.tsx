"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Slide = { src: string; title: string; caption?: string; description?: string };

export default function MediaViewer({ slides, start = 0, close }: {
  slides: Slide[]; start?: number; close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const [index, select] = useState(start);
  const [failed, fail] = useState("");
  const { src, title, caption, description } = slides[index];
  const video = /\.mp4(?:\?|$)/i.test(src);
  const count = slides.length;

  function move(by: number) {
    swipe.current = null;
    select(n => (n + by + count) % count);
  }

  function down(e: PointerEvent<HTMLDivElement>) {
    swipe.current = null;
    if (count < 2 || video || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }

  function up(e: PointerEvent<HTMLDivElement>) {
    const from = swipe.current;
    swipe.current = null;
    if (!from || from.id !== e.pointerId) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx > 0 ? -1 : 1);
  }

  useEffect(() => {
    const dialog = ref.current!;
    const old = document.body.style.overflow;
    const focus = document.activeElement;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = old;
      if (focus instanceof HTMLElement) focus.focus({ preventScroll: true });
    };
  }, []);

  const button = "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline-2";
  return <dialog ref={ref} aria-label={title} onCancel={close}
    className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-[#071416] p-0 text-white open:flex backdrop:bg-black"
    onKeyDown={e => {
      if (e.target instanceof HTMLVideoElement || e.ctrlKey || e.metaKey || count < 2) return;
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    }}>
    <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-2 sm:px-6">
      <div className="min-w-0">
        <div role="heading" aria-level={2} className="truncate font-bold sm:text-lg">{title}</div>
        {caption && <p className="truncate text-sm text-slate-300">{caption}</p>}
      </div>
      <button className={button} aria-label="Close viewer" onClick={close}><X/></button>
    </div>
    <div className="relative grid min-h-0 flex-1 place-items-center overflow-hidden bg-black select-none"
      style={{ touchAction: video ? "auto" : "none" }} onPointerDown={down} onPointerUp={up}
      onPointerCancel={() => { swipe.current = null; }}>
      {failed === src ? <p role="status">This file is unavailable.</p> : video ?
        <video key={src} controls src={src} playsInline preload="metadata" aria-label={title}
          className="absolute inset-0 size-full object-contain" onError={() => fail(src)}/> :
        // Use the original image so the viewer is independent of the card thumbnail.
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt={title+" · "+(index+1)} draggable={false}
          className="absolute inset-0 size-full object-contain" onError={() => fail(src)}/>}
    </div>
    {count > 1 && <div className="flex shrink-0 items-center justify-center gap-4 py-2">
      <button className={button} aria-label="Previous item" onClick={() => move(-1)}><ChevronLeft/></button>
      <span aria-live="polite" className="min-w-12 text-center text-sm tabular-nums">{index+1} / {count}</span>
      <button className={button} aria-label="Next item" onClick={() => move(1)}><ChevronRight/></button>
    </div>}
    {description && <p className="mx-auto max-h-[15dvh] max-w-3xl overflow-y-auto px-6 py-2 text-center text-sm whitespace-pre-line text-slate-200">{description}</p>}
  </dialog>;
}
