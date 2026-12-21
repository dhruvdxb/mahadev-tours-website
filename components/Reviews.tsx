"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Star } from "lucide-react";
import type { Review } from "@/lib/showcase";
import MediaViewer from "./MediaViewer";

const profile = "https://www.google.com/maps/place/MAHADEV+TOUR+AND+TRAVELS/@21.2094019,72.7773896,852m/data=!3m1!1e3!4m6!3m5!1s0x3be04d70f233be9f:0x9c6cca38321ca64b!8m2!3d21.2100477!4d72.7775711!16s%2Fg%2F11n48s133_";
function Rating({value}:{value:number}){
  return <span className="inline-flex gap-1" role="img" aria-label={value+" out of 5 stars"}>
    {[1,2,3,4,5].map(n=><Star key={n} size={18} className={n<=Math.round(value)?"fill-amber-400 text-amber-400":"text-gray-300"}/>)}
  </span>;
}

function Card({r,open}:{r:Review;open:()=>void}){
  const [more,setMore]=useState(false);
  const [failed,setFailed]=useState(false);
  const [noAvatar,hideAvatar]=useState(false);
  const [long,setLong]=useState(false);
  const content=useRef<HTMLParagraphElement>(null);
  useEffect(()=>{
    const el=content.current!;
    const check=()=>{if(!more)setLong(el.scrollHeight>el.clientHeight+1)};
    const observer=new ResizeObserver(check);
    observer.observe(el); check();
    return ()=>observer.disconnect();
  },[more]);
  return <article className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
    <div className="flex items-center gap-4 px-5 pt-6 sm:px-6">
      <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-teal-50 text-xl font-extrabold text-primary-dark">
        {r.avatar && !noAvatar?<Image src={r.avatar} alt="" unoptimized fill className="object-cover" onError={()=>hideAvatar(true)}/>:
          r.name.trim().split(/\s+/).slice(0,2).map(word=>word.charAt(0)).join("").toUpperCase()}
      </div>
      <div className="min-w-0">
        <h3 className="text-lg font-bold tracking-tight wrap-anywhere">{r.name}</h3>
        <p className="text-sm font-medium text-primary-dark wrap-anywhere">{r.tripName}</p>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-3 px-5 pt-5 sm:px-6">
      <Rating value={r.rating}/>
      {r.reviewDate && <time dateTime={r.reviewDate} className="text-sm text-gray-600">{new Date(r.reviewDate).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"})}</time>}
    </div>
    <div className="flex-1 px-5 pt-3 pb-5 sm:px-6">
      <p ref={content} className={"leading-relaxed whitespace-pre-line text-gray-700 wrap-anywhere "+(more?"":"line-clamp-5")}>{r.text}</p>
      {long && <button aria-expanded={more} onClick={()=>setMore(!more)} className="mt-2 cursor-pointer text-sm font-bold text-primary-dark hover:underline">{more?"Show less":"Read more"}</button>}
    </div>
    {r.image && !failed && <button className="group relative m-3 mt-auto aspect-[3/2] cursor-zoom-in overflow-hidden rounded-2xl bg-gray-100" onClick={open}
      aria-haspopup="dialog" aria-label={"Open trip photo by "+r.name}>
      <Image fill alt={r.tripName} src={r.image} unoptimized={r.image.startsWith("https://")} sizes="(max-width:720px) 90vw, (max-width:1023px) 45vw, 380px"
        className="object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.03]" onError={()=>setFailed(true)}/>
      <span className="absolute right-3 bottom-3 rounded-full bg-black/65 p-2.5 text-white"><Expand size={18}/></span>
    </button>}
  </article>;
}

export default function Reviews({reviews,home=false,unavailable}:{reviews:Review[];home?:boolean;unavailable?:boolean}){
  const track=useRef<HTMLDivElement>(null);
  const [photo,setPhoto]=useState<number|null>(null);
  const [bounds,setBounds]=useState({left:false,right:false});
  useEffect(()=>{
    const el=track.current;
    if(!el)return;
    function sync(){
      if(el)setBounds({left:el.scrollLeft>2,right:el.scrollLeft+el.clientWidth<el.scrollWidth-2});
    }
    sync();
    const observer=new ResizeObserver(sync);
    observer.observe(el);
    el.addEventListener("scroll",sync);
    return ()=>{observer.disconnect();el.removeEventListener("scroll",sync)};
  },[reviews.length]);
  function step(dir:number){
    const el=track.current;
    if(!el||el.children.length<2)return;
    const width=el.children[1].getBoundingClientRect().left-el.children[0].getBoundingClientRect().left;
    el.scrollBy({left:width*dir,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
  if(home&&!reviews.length)return null;
  const photos=reviews.filter(r=>r.image);
  const Wrapper=home?"section":"main", Heading=home?"h2":"h1";
  const average=reviews.reduce((sum,r)=>sum+r.rating,0)/reviews.length;
  const control="grid size-11 cursor-pointer place-items-center rounded-full border border-primary/30 bg-white text-primary-dark transition-colors hover:bg-teal-50 disabled:cursor-default disabled:opacity-40";
  return <Wrapper aria-label="Traveller reviews" className={home?"bg-[#f0f7f5] py-16":"min-h-screen bg-background pt-32 pb-28 md:pt-36"}>
    <div className={home?"mx-auto w-[var(--wrap)] max-w-[1340px]":"mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-5">
        <div>
          <Heading className={"font-extrabold tracking-tight "+(home?"text-3xl md:text-4xl":"text-4xl md:text-5xl")}>Traveller reviews</Heading>
          {reviews.length>0&&<div className="mt-3 flex flex-wrap items-center gap-2.5 text-sm text-gray-600">
            <strong className="text-xl text-primary-dark">{average.toFixed(1)}</strong><Rating value={average}/><span>{reviews.length} {home?"featured ":""}{reviews.length===1?"review":"reviews"}</span>
          </div>}
        </div>
        <div className="flex items-center gap-3">
          {home&&<Link href="/reviews" className="mr-2 font-semibold text-primary-dark hover:underline">All reviews</Link>}
          {(bounds.left||bounds.right)&&<>
            <button className={control} onClick={()=>step(-1)} disabled={!bounds.left} aria-label="Previous review"><ChevronLeft/></button>
            <button className={control} onClick={()=>step(1)} disabled={!bounds.right} aria-label="Next review"><ChevronRight/></button>
          </>}
        </div>
      </div>
      {!reviews.length?<p>{unavailable?"Reviews are temporarily unavailable. Please try again.":"No reviews have been published yet."}</p>:
        <div ref={track} role="region" aria-roledescription="carousel" aria-label="Customer experiences" tabIndex={0}
          onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();step(e.key==="ArrowRight"?1:-1)}}}
          className="grid auto-cols-[100%] grid-flow-col snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:thin] sm:auto-cols-[calc((100%_-_20px)/2)] lg:auto-cols-[calc((100%_-_40px)/3)]">
          {reviews.map(r=><div key={r.id} className="grid min-w-0 snap-start"><Card r={r} open={()=>setPhoto(photos.indexOf(r))}/></div>)}
        </div>}
      <div className="mt-7 text-center">
        <a href={profile} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-3 rounded-full border border-gray-200 bg-white px-6 py-3 font-semibold text-primary-dark shadow-sm transition-colors hover:border-primary">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21"><path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.09-1.92 3.27-4.75 3.27-8.1Z"/><path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.29-2.65l-3.57-2.77c-.98.66-2.23 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.86A11 11 0 0 0 12 23Z"/><path fill="#fbbc05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.04H2.15a11 11 0 0 0 0 9.92Z"/><path fill="#ea4335" d="M12 5.37c1.62 0 3.06.56 4.21 1.64l3.15-3.16A10.6 10.6 0 0 0 12 1a11 11 0 0 0-9.85 6.04L5.84 9.9A6.5 6.5 0 0 1 12 5.37Z"/></svg>
          View All Google Reviews
        </a>
      </div>
      {photo!==null&&<MediaViewer start={photo} close={()=>setPhoto(null)} slides={photos.map(r=>({src:r.image,title:r.tripName,caption:r.name}))}/>}
    </div>
  </Wrapper>
}
