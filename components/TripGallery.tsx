"use client";

import { useState } from "react";
import MediaViewer from "./MediaViewer";
import SponsorBanner, { SponsoredItems } from "./SponsorBanner";
import Link from "next/link";
import { ArrowRight, Film, Images, MapPin, Play } from "lucide-react";
import type { TripAlbum } from "@/lib/gallery";

const isClip = (url: string) => url.endsWith(".mp4");
const dateLabel = (date: string) => new Date(date).toLocaleDateString("en-IN", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

function AlbumCard({ album, open }: { album: TripAlbum; open: () => void }) {
  const [coverFailed, setCoverFailed] = useState(false);
  const cover = album.media[0];
  const videos = album.media.filter(isClip).length;
  const photos = album.media.length - videos;
  return (
    <button onClick={open} aria-haspopup="dialog" aria-label={"Open album — " + album.title}
      className="group editorial-card flex w-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-border bg-white text-left shadow-sm transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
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
        <span className="mt-2 mb-5 editorial-title text-xl leading-snug font-bold tracking-tight text-slate-900 wrap-anywhere">{album.title}</span>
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

export default function TripGallery({ albums, home = false, unavailable, adStart }: {
  albums: TripAlbum[]; home?: boolean; adStart?: number; unavailable?: boolean;
}) {
  const [selected, setSelected] = useState<TripAlbum | null>(null);
  if (home && !albums.length) return null;
  const Wrapper = home ? "section" : "main";
  const Heading = home ? "h2" : "h1";
  return (
    <Wrapper className={home ? "bg-white py-16" : "min-h-screen bg-background pt-32 pb-24 md:pt-36"}>
      <div className={home ? "mx-auto w-[var(--wrap)] max-w-[1340px]" : "page-wrap"}>
        <div className={home ? "mb-8 flex flex-wrap items-center justify-between gap-4 md:mb-10" : "page-intro"}>
          <div>
            {!home && <p className="page-kicker">Travel memories</p>}
            <Heading className={home ? "text-3xl font-extrabold tracking-tight md:text-4xl" : "text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl"}>Our Gallery</Heading>
            {albums.length > 0 && <p className="mt-3 text-base text-slate-600 md:text-lg">Photos and videos from our recent trips.</p>}
          </div>
          {home && <Link href="/gallery" className="inline-flex items-center gap-2 font-semibold text-primary-dark hover:underline">View all albums <ArrowRight size={17} /></Link>}
        </div>
        {albums.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <SponsoredItems slot={home ? "home" : "gallery"} start={adStart}>
              {albums.map(album => <AlbumCard key={album.id} album={album} open={() => setSelected(album)} />)}
            </SponsoredItems>
          </div>
        ) : <EmptyGallery unavailable={unavailable} />}
        {!home && <SponsorBanner slot="gallery" />}
        {selected && <MediaViewer close={() => setSelected(null)} slides={selected.media.map(src => ({
          src, title: selected.title, description: selected.description,
          caption: [selected.location, dateLabel(selected.date)].filter(Boolean).join(" · "),
        }))} />}
      </div>
    </Wrapper>
  );
}
