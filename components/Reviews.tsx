"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, Star } from "lucide-react";
import { googleMapsProfile as profile } from "@/lib/contact";
import type { Review } from "@/lib/showcase";
import MediaViewer from "./MediaViewer";
import SponsorBanner, { SponsoredItems } from "./SponsorBanner";
import s from "./Reviews.module.css";

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="32" height="32"><path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.09-1.92 3.27-4.75 3.27-8.1Z"/><path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.29-2.65l-3.57-2.77c-.98.66-2.23 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.86A11 11 0 0 0 12 23Z"/><path fill="#fbbc05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.04H2.15a11 11 0 0 0 0 9.92Z"/><path fill="#ea4335" d="M12 5.37c1.62 0 3.06.56 4.21 1.64l3.15-3.16A10.6 10.6 0 0 0 12 1a11 11 0 0 0-9.85 6.04L5.84 9.9A6.5 6.5 0 0 1 12 5.37Z"/></svg>;
}

function Rating({value}: {value: number}) {
  return <span className={s.stars} role="img" aria-label={value+" out of 5 stars"}>
    {[0,1,2,3,4].map(n => <span key={n}>
      <Star fill="currentColor" strokeWidth={1}/>
      <Star fill="currentColor" strokeWidth={1} style={{clipPath:"inset(0 "+Math.min(100, Math.max(0, (n+1-value)*100))+"% 0 0)"}}/>
    </span>)}
  </span>;
}

function Card({r, open}: {r: Review; open: () => void}) {
  const [more, setMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [noAvatar, hideAvatar] = useState(false);
  const [long, setLong] = useState(false);
  const content = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = content.current!;
    const check = () => { if (!more) setLong(el.scrollHeight > el.clientHeight+1); };
    const observer = new ResizeObserver(check);
    observer.observe(el);
    check();
    return () => observer.disconnect();
  }, [more, r.text]);

  return <article className={s.card}>
    <div className={s.top}>
      <div className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <Rating value={r.rating}/>
        {r.reviewDate && <time dateTime={r.reviewDate}>
          {new Date(r.reviewDate).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"})}
        </time>}
      </div>
      <a href={profile} target="_blank" rel="noopener noreferrer"
        aria-label="View Mahadev Tour & Travels on Google Maps"
        className="-m-1.5 shrink-0 rounded-full p-1.5 focus-visible:outline-2">
        <GoogleMark/>
      </a>
    </div>
    <span aria-hidden="true" className={s.quote}>“</span>
    <blockquote>
      <p ref={content} className={more ? undefined : "line-clamp-6"}>{r.text}</p>
      {long && <button aria-expanded={more} onClick={() => setMore(!more)} className={s.more}>
        {more ? "Show less" : "Read more"}
      </button>}
    </blockquote>
    <div className={s.byline}>
      {r.avatar && !noAvatar && <Image src={r.avatar} alt="" unoptimized width={58} height={58}
        className={s.avatar} onError={() => hideAvatar(true)}/>}
      <div className={s.traveller}>
        <h3>{r.name}</h3>
        <p>{r.tripName}</p>
      </div>
      {r.image && !failed && <button className={s.photo} onClick={open}
        aria-haspopup="dialog" aria-label={"Open trip photo by "+r.name}>
        <Image alt={r.tripName} src={r.image} fill sizes="112px"
          unoptimized={r.image.startsWith("https://") || r.image.startsWith("/api/")}
          className="object-cover" onError={() => setFailed(true)}/>
        <span><Expand size={14} aria-hidden="true"/></span>
      </button>}
    </div>
  </article>;
}

export default function Reviews({reviews, home=false, unavailable}: {
  reviews: Review[]; home?: boolean; unavailable?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [photo, setPhoto] = useState<number|null>(null);
  const [bounds, setBounds] = useState({left:false, right:false});
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const sync = () => {
      const left = el.scrollLeft > 2;
      const right = el.scrollLeft+el.clientWidth < el.scrollWidth-2;
      setBounds(prev => prev.left === left && prev.right === right ? prev : {left,right});
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    const slides = new MutationObserver(sync);
    slides.observe(el, {childList:true, subtree:true});
    el.addEventListener("scroll",sync);
    return () => {observer.disconnect(); slides.disconnect(); el.removeEventListener("scroll",sync);};
  }, [reviews.length]);

  function step(dir: number) {
    const el = track.current;
    if (!el) return;
    const slides = Array.from(el.children).filter(child => child.clientWidth);
    if (slides.length < 2) return;
    const width = slides[1].getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
    el.scrollBy({left:width*dir, behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
  if (home && !reviews.length) return null;
  const photos = reviews.filter(r => r.image);
  const Wrapper = home ? "section" : "main";
  const Heading = home ? "h2" : "h1";
  const average = reviews.length ? reviews.reduce((sum,r) => sum+r.rating,0)/reviews.length : 0;
  const cards = reviews.map(r => <Card key={r.id} r={r} open={() => setPhoto(photos.indexOf(r))}/>);
  const canScroll = bounds.left || bounds.right;

  return <Wrapper aria-label="Traveller reviews" className={home ? s.section : s.page}>
    <div className={s.wrap}>
      {home ? <Heading className="sr-only">Traveller reviews</Heading> : <div className="page-intro"><p className="page-kicker">Travel with confidence</p><Heading>Traveller reviews</Heading><p>Stories and experiences shared by our travellers.</p></div>}
      <div className={s.summary}>
        <a href={profile} target="_blank" rel="noopener noreferrer">
          <GoogleMark/>Google Reviews<ArrowUpRight size={17} aria-hidden="true"/>
        </a>
        {reviews.length > 0 && <div className={s.score}>
          <strong>{average.toFixed(1)}</strong>
          <Rating value={average}/>
          <span>{reviews.length} {home ? "featured" : "website"} {reviews.length === 1 ? "review" : "reviews"}</span>
        </div>}
      </div>
      {!reviews.length ? <p className="text-center">{unavailable ? "Reviews are temporarily unavailable. Please try again." : "No reviews have been published yet."}</p> :
        <div ref={track} role="region" aria-roledescription="carousel" aria-label="Customer experiences" tabIndex={0}
          className={s.track} onKeyDown={e => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              step(e.key === "ArrowRight" ? 1 : -1);
            }
          }}>
          {home ? cards : <SponsoredItems slot="reviews">{cards}</SponsoredItems>}
        </div>}
      <div className={s.controls}>
        {canScroll && <button onClick={() => step(-1)} disabled={!bounds.left} aria-label="Previous review"><ChevronLeft size={20}/></button>}
        <a href={profile} target="_blank" rel="noopener noreferrer">View All Google Reviews<ArrowUpRight size={17} aria-hidden="true"/></a>
        {canScroll && <button onClick={() => step(1)} disabled={!bounds.right} aria-label="Next review"><ChevronRight size={20}/></button>}
      </div>
      {home ? <Link className={s.all} href="/reviews">All traveller reviews</Link>
        : <SponsorBanner slot="reviews" />}
      {photo !== null && <MediaViewer start={photo} close={() => setPhoto(null)}
        slides={photos.map(r => ({src:r.image,title:r.tripName,caption:r.name}))}/>}
    </div>
  </Wrapper>;
}
