"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Film, Images, MapPin, Play, X } from "lucide-react";
import type { TripAlbum } from "@/lib/gallery";

const isClip = (url: string) => url.endsWith(".mp4");
const dateLabel = (date: string) => new Date(date).toLocaleDateString("en-IN", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

function AlbumViewer({ album, close }: { album: TripAlbum; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [position, setPosition] = useState(0);
  const [failed, setFailed] = useState("");
  const count = album.media.length;
  const url = album.media[position];
  const move = (amount: number) => setPosition(n => (n + amount + count) % count);

  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog ref={ref} aria-label={album.title} onCancel={close}
      onClick={e => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={e => {
        if (e.target instanceof HTMLVideoElement) return;
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
      className="fixed inset-0 m-auto w-full max-w-5xl max-h-[95dvh] rounded-2xl bg-[#0b1c20] p-0 text-white shadow-2xl backdrop:bg-black/80 sm:w-[92vw]">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-lg font-bold wrap-anywhere">{album.title}</h2>
          <p className="text-sm text-slate-300 wrap-anywhere">{[album.location, dateLabel(album.date)].filter(Boolean).join(" · ")}</p>
        </div>
        <button aria-label="Close album" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20" onClick={close}><X /></button>
      </div>
      <div className="flex h-[min(60dvh,680px)] items-center justify-center bg-black">
        {failed === url ? <p role="status">This file is unavailable.</p> : isClip(url) ? (
          <video key={url} src={url} controls playsInline preload="metadata" aria-label={album.title + " video " + (position + 1)}
            className="size-full object-contain" onError={() => setFailed(url)} />
        ) : (
          // Direct URLs let unpublishing revoke access without an image optimisation cache.
          // eslint-disable-next-line @next/next/no-img-element
          <img key={url} src={url} alt={album.title + " photo " + (position + 1)}
            className="size-full object-contain" onError={() => setFailed(url)} />
        )}
      </div>
      <div className="flex items-center justify-center gap-5 px-4 py-3">
        {count > 1 && <button className="grid size-11 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Previous item" onClick={() => move(-1)}><ChevronLeft /></button>}
        <span aria-live="polite" className="min-w-24 text-center text-sm font-medium tabular-nums">
          {isClip(url) ? "Video" : "Photo"} {position + 1} of {count}
        </span>
        {count > 1 && <button className="grid size-11 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Next item" onClick={() => move(1)}><ChevronRight /></button>}
      </div>
      {album.description && <p className="mx-auto max-w-3xl px-6 pb-5 text-center text-sm leading-relaxed text-slate-200 whitespace-pre-line wrap-anywhere">{album.description}</p>}
    </dialog>
  );
}

function AlbumCard({ album, open }: { album: TripAlbum; open: () => void }) {
  const [coverFailed, setCoverFailed] = useState(false);
  const cover = album.media[0];
  const videos = album.media.filter(isClip).length;
  const photos = album.media.length - videos;
  return (
    <button onClick={open} aria-haspopup="dialog" aria-label={"Open album — " + album.title}
      className="group flex w-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-border bg-white text-left shadow-sm transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
      <span className="relative grid aspect-[3/2] w-full place-items-center overflow-hidden bg-slate-100 text-primary-dark">
        {coverFailed ? <Images size={36} /> : isClip(cover) ? (
          <>
            <video src={cover + "#t=0.1"} aria-hidden="true" playsInline muted preload="metadata" onError={() => setCoverFailed(true)}
              className="absolute inset-0 size-full object-contain" />
            <span className="relative grid size-12 place-items-center rounded-full bg-black/65 text-white"><Play size={19} fill="currentColor" /></span>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" src={cover} loading="lazy" onError={() => setCoverFailed(true)} className="absolute inset-0 size-full object-contain" />
        )}
      </span>
      <span className="flex w-full flex-1 flex-col p-5 sm:p-6">
        <span className="flex items-center justify-between gap-3 text-sm text-slate-600">
          <time dateTime={album.date} className="shrink-0">{dateLabel(album.date)}</time>
          {album.location && <span className="flex min-w-0 items-center gap-1 text-primary-dark"><MapPin size={15} className="shrink-0" /><span className="truncate">{album.location}</span></span>}
        </span>
        <span className="mt-2 mb-5 text-xl leading-snug font-bold tracking-tight text-slate-900 wrap-anywhere">{album.title}</span>
        <span className="mt-auto flex flex-wrap items-center gap-4 border-t border-border pt-4 text-sm font-medium text-slate-600">
          {photos > 0 && <span className="inline-flex items-center gap-2"><Images size={17} />{photos} {photos === 1 ? "photo" : "photos"}</span>}
          {videos > 0 && <span className="inline-flex items-center gap-2"><Film size={17} />{videos} {videos === 1 ? "video" : "videos"}</span>}
          <ArrowRight className="ml-auto text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1" size={21} />
        </span>
      </span>
    </button>
  );
}

function EmptyGallery({ unavailable }: { unavailable?: boolean }) {
  return (
    <div className="grid items-center gap-6 overflow-hidden rounded-3xl border border-border bg-white shadow-sm md:grid-cols-2">
      <div className="px-6 pt-8 pb-2 sm:p-10 lg:p-14">
        <Images className="mb-5 text-primary" size={32} />
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">{unavailable ? "We couldn’t load the albums" : "Our first album is on the way"}</h2>
        <p className="mt-3 max-w-md text-base leading-relaxed text-slate-600">
          {unavailable ? "Please try again in a moment." : "Soon you’ll find photos and videos from our trips here. In the meantime, explore where we’re going next."}
        </p>
        <Link href={unavailable ? "/gallery" : "/packages"} className="mt-6 inline-flex items-center gap-3 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white hover:bg-primary-dark">
          {unavailable ? "Try again" : "Explore packages"}<ArrowRight size={17} />
        </Link>
      </div>
      <div className="min-h-56 self-stretch bg-[url('/banners/somnath.webp')] bg-cover bg-center md:min-h-96" aria-hidden="true" />
    </div>
  );
}

export default function TripGallery({ albums, home = false, unavailable }: {
  albums: TripAlbum[]; home?: boolean; unavailable?: boolean;
}) {
  const [selected, setSelected] = useState<TripAlbum | null>(null);
  if (home && !albums.length) return null;
  const Wrapper = home ? "section" : "main";
  const Heading = home ? "h2" : "h1";
  return (
    <Wrapper className={home ? "bg-white py-16" : "min-h-screen bg-background pt-32 pb-24 md:pt-36"}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 md:mb-10">
          <div>
            <Heading className={home ? "text-3xl font-extrabold tracking-tight md:text-4xl" : "text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl"}>Our Gallery</Heading>
            {albums.length > 0 && <p className="mt-3 text-base text-slate-600 md:text-lg">Photos and videos from our recent trips.</p>}
          </div>
          {home && <Link href="/gallery" className="inline-flex items-center gap-2 font-semibold text-primary-dark hover:underline">View all albums <ArrowRight size={17} /></Link>}
        </div>
        {albums.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map(album => <AlbumCard key={album.id} album={album} open={() => setSelected(album)} />)}
          </div>
        ) : <EmptyGallery unavailable={unavailable} />}
        {selected && <AlbumViewer album={selected} close={() => setSelected(null)} />}
      </div>
    </Wrapper>
  );
}
