"use client";

import { useRef } from "react";
import { CalendarDays, ChevronDown, Clock3, Compass, Heart, MapPin, Search, type LucideIcon } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type { TourPackage } from "@/data/packages";
import { SponsoredItems } from "./SponsorBanner";
import { destinationName, landscape, tripLength, type Filters } from "@/lib/home-tours";
import { whatsapp } from "@/lib/contact";
import s from "./Packages.module.css";
import h from "./Home.module.css";

function Choice({ name, label, prompt, icon: Icon, values }: {
  name: keyof Filters; label: string; prompt: string; icon: LucideIcon; values: string[];
}) {
  const options = [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  return (
    <label className={s.choice}>
      <Icon size={25} strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
      <select name={name} aria-label={label} defaultValue="">
        <option value="">{prompt}</option>
        {options.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
      <ChevronDown size={17} aria-hidden="true" />
    </label>
  );
}

function TourCard({ tour, saved, toggle }: { tour: TourPackage; saved: boolean; toggle: () => void }) {
  const photo = landscape(tour.title);
  return (
    <article className={s.trip}>
      <div className={s.pic} data-poster={!photo}>
        <Image alt="" src={photo ?? tour.image} unoptimized fill sizes="(max-width:650px) 90vw, 33vw" />
        <span className={s.meta}><Clock3 size={15} />{tripLength(tour.duration)}</span>
        <button className={s.heart} onClick={toggle} aria-label={`Save tour, ${tour.title}`} aria-pressed={saved}>
          <Heart size={19} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className={s.body}>
        <div className={s.location}><MapPin size={15} />{destinationName(tour.location)}</div>
        <h3><Link href={`/packages/${tour.id}`}>{tour.title}</Link></h3>
        {tour.departureDates?.length ? (
          <div className={s.date}><CalendarDays size={15} />{tour.departureDates[0]}</div>
        ) : null}
        <div className={s.price}>
          <span>From <strong>₹{tour.price.startingFrom.toLocaleString("en-IN")}</strong> / person</span>
          <span>View itinerary</span>
        </div>
      </div>
    </article>
  );
}

type Props = {
  tourPackages: TourPackage[]; tours: TourPackage[]; unavailable?: boolean;
  search: Filters | null; setSearch: (filters: Filters | null) => void;
  saved: number[]; toggle: (id: number) => void;
};

export default function Packages({ tourPackages, tours, search, setSearch, unavailable, saved, toggle }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const filtered = search && Object.values(search).some(Boolean);

  function showResults(filters: Filters | null) {
    setSearch(filters);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }

  function reset() {
    form.current?.reset();
    showResults(null);
  }

  if (!tourPackages.length) return (
    <section id="tours" className={`${h.wrap} ${s.empty}`} role="status">
      <h2>{unavailable ? "Tours are temporarily unavailable" : "New departures are coming soon"}</h2>
      <p>Contact our team for the latest dates and fares.</p>
      <a className={h.action} href={whatsapp}>Ask on WhatsApp</a>
      {unavailable && <button className={h.all} onClick={() => window.location.reload()}>Try again</button>}
    </section>
  );

  return (
    <div className={h.wrap} id="tours">
      <form ref={form} role="search" aria-label="Find your tour" className={s.finder}
        onSubmit={event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          showResults({
            destination: String(data.get("destination")),
            category: String(data.get("category")),
            duration: String(data.get("duration")),
          });
        }}>
        <Choice name="destination" label="Destination" prompt="All destinations" icon={MapPin}
          values={tourPackages.map(tour => destinationName(tour.location))} />
        <Choice name="category" label="Tour type" prompt="All tour types" icon={Compass}
          values={tourPackages.flatMap(tour => tour.categories)} />
        <Choice name="duration" label="Duration" prompt="Any duration" icon={Clock3}
          values={tourPackages.map(tour => tripLength(tour.duration))} />
        <button type="submit" className={h.action}><Search size={21} />Find tours</button>
      </form>
      <section className={s.picks} aria-labelledby="results">
        <div className={h.headline}>
          <div>
            <p className={h.eyebrow}>{filtered ? "Search results" : "Plan your trip"}</p>
            <h2 id="results" ref={heading} tabIndex={-1} aria-live="polite">
              {filtered ? `${tours.length} tour${tours.length === 1 ? "" : "s"} found` : search ? "All tours" : "Popular tours"}
            </h2>
          </div>
          {search ? <button className={h.all} onClick={reset}>{filtered ? "Clear filters" : "Show fewer"}</button>
            : <button className={h.all} onClick={() => {
              form.current?.reset();
              showResults({ destination: "", category: "", duration: "" });
            }}>View all tours</button>}
        </div>
        {tours.length ? (
          <div className={s.cards}>
            <SponsoredItems slot="home">
              {tours.map(t => <TourCard key={t.id} tour={t} saved={saved.includes(t.id)} toggle={() => toggle(t.id)} />)}
            </SponsoredItems>
          </div>
        ) : (
          <div className={s.empty}>
            <h3>No tours match these filters</h3>
            <p>Try a different destination or trip length.</p>
            <button className={h.action} onClick={() => {
              form.current?.reset();
              setSearch(null);
              form.current?.querySelector("select")?.focus();
            }}>Start again</button>
          </div>
        )}
      </section>
    </div>
  );
}
