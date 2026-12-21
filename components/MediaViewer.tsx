"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, X } from "lucide-react";

type Slide = { src: string; title: string; caption?: string; description?: string };
type Point = { x: number; y: number };
const origin = { x: 0, y: 0 };
const distance = (a: Point, b: Point) => Math.hypot(a.x-b.x, a.y-b.y);

export default function MediaViewer({ slides, start = 0, close }: {
  slides: Slide[]; start?: number; close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [index, select] = useState(start);
  const [zoom, scale] = useState(1);
  const [offset, shift] = useState(origin);
  const [failed, fail] = useState("");
  const pointers = useRef(new Map<number,Point>());
  const drag = useRef({ from: origin, base: origin, span: 0, scale: 1, pinched: false });
  const {src, title, caption, description} = slides[index];
  const video = /\.mp4(?:\?|$)/i.test(src);
  const count = slides.length;
  function bounded(point:Point, z:number) {
    const el = area.current;
    const img = el?.querySelector("img");
    if (!el || !img?.naturalWidth || z <= 1) return origin;
    const fit = Math.min(el.clientWidth/img.naturalWidth,el.clientHeight/img.naturalHeight);
    const axis = (v:number,available:number) => Math.sign(v)*Math.min(Math.abs(v),Math.max(0,available/2));
    return {x:axis(point.x,img.naturalWidth*fit*z-el.clientWidth),y:axis(point.y,img.naturalHeight*fit*z-el.clientHeight)};
  }
  function magnify(value:number) {
    const z = Math.min(5,Math.max(1,value));
    scale(z);
    shift(bounded(offset,z));
  }
  function move(by:number) {
    pointers.current.clear();
    magnify(1);
    select(n=>(n+by+count)%count);
  }
  function down(e:PointerEvent<HTMLDivElement>) {
    if(e.button!==0 || e.target instanceof HTMLVideoElement) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p={x:e.clientX,y:e.clientY};
    const tracked=pointers.current;
    tracked.set(e.pointerId,p);
    const [a,b]=Array.from(tracked.values());
    drag.current={from:p,base:offset,scale:zoom,span:b?distance(a,b):0,pinched:!!b};
  }
  function slide(e:PointerEvent<HTMLDivElement>) {
    const tracked=pointers.current;
    if(!tracked.has(e.pointerId)) return;
    tracked.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const [a,b]=Array.from(tracked.values());
    const d=drag.current;
    if(b && d.span) magnify(d.scale*distance(a,b)/d.span);
    else if(zoom>1 && !d.pinched) shift(bounded({x:d.base.x+a.x-d.from.x,y:d.base.y+a.y-d.from.y},zoom));
  }
  function up(e:PointerEvent<HTMLDivElement>) {
    if(!pointers.current.delete(e.pointerId) || drag.current.pinched || zoom>1) return;
    const x=e.clientX-drag.current.from.x, y=e.clientY-drag.current.from.y;
    if(Math.abs(x)>48 && Math.abs(x)>Math.abs(y)*1.4) move(x>0?-1:1);
  }
  useEffect(()=>{
    const dialog=ref.current!;
    const old=document.body.style.overflow;
    const focus=document.activeElement;
    document.body.style.overflow="hidden";
    dialog.showModal();
    function reset(){scale(1); shift(origin);}
    window.addEventListener("resize",reset);
    return ()=>{
      window.removeEventListener("resize",reset);
      dialog.close(); document.body.style.overflow=old;
      if (focus instanceof HTMLElement) focus.focus({preventScroll:true});
    };
  },[]);
  const button="inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 focus-visible:outline-2";
  return <dialog ref={ref} aria-label={title} onCancel={close}
    className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-[#071416] p-0 text-white open:flex backdrop:bg-black"
    onKeyDown={e=>{
      if(e.target instanceof HTMLVideoElement || e.ctrlKey || e.metaKey) return;
      if(e.key==="ArrowRight") move(1);
      if(e.key==="ArrowLeft") move(-1);
      if(!video && ["+","=","-","0"].includes(e.key)) magnify(e.key==="0"?1:zoom+(e.key==="-"?-0.5:0.5));
    }}>
    <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-2 sm:px-7 sm:py-4">
      <div className="min-w-0"><div role="heading" aria-level={2} className="truncate text-lg font-bold">{title}</div>
        {caption && <p className="truncate text-sm text-slate-300">{caption}</p>}</div>
      <button className={button} aria-label="Close viewer" onClick={close}><X/></button>
    </div>
    <div className="relative grid min-h-0 flex-1 place-items-center overflow-hidden bg-black select-none" ref={area}
      style={{touchAction:video?"auto":"none"}} onPointerDown={down} onPointerMove={slide} onPointerUp={up}
      onPointerCancel={e=>pointers.current.delete(e.pointerId)}
      onDoubleClick={()=>{if(!video)magnify(zoom>1?1:2)}}>
      {failed===src?<p role="status">This file is unavailable.</p>:video?
        <video key={src} controls src={src} playsInline preload="metadata" aria-label={title} className="absolute inset-0 size-full object-contain" onError={()=>fail(src)}/>:
        // The published file is already compressed. Keep all the available pixels when zooming.
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt={title+" · "+(index+1)} draggable={false} onError={()=>fail(src)}
          className="absolute inset-0 size-full object-contain" style={{transform:"translate("+offset.x+"px,"+offset.y+"px) scale("+zoom+")",cursor:zoom>1?"grab":"zoom-in"}}/>}
    </div>
    <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 px-2 py-3 sm:gap-4">
      {count>1 && <button className={button} aria-label="Previous item" onClick={()=>move(-1)}><ChevronLeft/></button>}
      <span aria-live="polite" className="min-w-12 text-center text-sm tabular-nums">{index+1} / {count}</span>
      {count>1 && <button className={button} aria-label="Next item" onClick={()=>move(1)}><ChevronRight/></button>}
      {!video && <><button className={button} aria-label="Zoom out" disabled={zoom<=1} onClick={()=>magnify(zoom-.5)}><Minus size={19}/></button>
        <button className="flex h-11 min-w-12 items-center justify-center gap-1 text-sm tabular-nums" aria-label="Reset zoom" onClick={()=>magnify(1)}><RotateCcw size={15} className="hidden sm:block"/>{Math.round(zoom*100)}%</button>
        <button className={button} aria-label="Zoom in" disabled={zoom>=5} onClick={()=>magnify(zoom+.5)}><Plus size={19}/></button></>}
    </div>
    {description && <p className="mx-auto max-h-[15dvh] max-w-3xl overflow-y-auto px-6 pb-3 text-center text-sm whitespace-pre-line text-slate-200">{description}</p>}
  </dialog>;
}
