"use client";

import { SponsoredItems } from "@/components/SponsorBanner";
import FareOptions from "@/components/FareOptions";
import { whatsapp } from "@/lib/contact";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, ArrowUpDown, SlidersHorizontal, Star, Search, UsersRound, Bus, Utensils, Info, RotateCcw } from "lucide-react";
import Link from "next/link";
import { PackageMeta, PackagePoster } from "@/components/PackagePoster";
import type { TourPackage } from "@/data/packages";

import TravelDates from "@/components/TravelDates";
import { defaultOrder, orderPackages, sortFields, toggleOrder, type RouteRatings } from "@/lib/package-order";
import styles from "./PackageFilters.module.css";
import { emptyFilters, filterPackages, indiaClock } from "@/lib/tour-feed";

const readTime = () => indiaClock();
const serverTime = () => ""; // The server has already filtered the feed in IST.
function subscribe(update: () => void) {
  const timer = window.setInterval(update, 15000);
  document.addEventListener("visibilitychange", update);
  return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); };
}

const orderDescriptions = {
  Rating: ["Lowest rating first", "Highest rating first"],
  Departure: ["Earliest departure first", "Latest departure first"],
  Duration: ["Shortest trip first", "Longest trip first"],
  Arrival: ["Earliest return first", "Latest return first"],
  Fare: ["Lowest fare first", "Highest fare first"],
};

const categoriesList = ["All", "Religious", "Monsoon", "Weekend Trip", "Family"];

export default function PackageList({ tourPackages, ratings, unavailable }: {
  tourPackages: TourPackage[];
  ratings: RouteRatings;
  unavailable?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const sorts = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState(defaultOrder);
  const [filters, setFilters] = useState(emptyFilters);
  const change = (values: Partial<typeof filters>) => setFilters(previous => ({...previous,...values}));
  const clock = useSyncExternalStore(subscribe, readTime, serverTime);
  const filteredPackages = orderPackages(filterPackages(tourPackages, filters, clock), order, ratings);
  const invalid = !!(filters.from && filters.to && filters.from > filters.to);

  // Keep floating contact links from intercepting taps on filters and sort arrows.
  useEffect(() => {
    const contacts = document.querySelector<HTMLElement>("[data-floating-contacts]");
    if (!contacts) return;
    const actions = Array.from(contacts.children);
    const update = () => {
      const controls = [panel.current, sorts.current].map(el => el?.getBoundingClientRect());
      const overlaps = actions.some(action => {
        const box = action.getBoundingClientRect();
        return controls.some(rect => rect && rect.right > box.left && rect.left < box.right &&
          rect.top < box.bottom && rect.bottom > box.top);
      });
      contacts.style.visibility = overlaps ? "hidden" : "";
    };
    const observer = new ResizeObserver(update);
    if (panel.current) observer.observe(panel.current);
    if (sorts.current) observer.observe(sorts.current);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      contacts.style.visibility = "";
    };
  }, [invalid, unavailable]);

  function clear() {
    setFilters(emptyFilters);
    setOrder(defaultOrder);
  }

  return (
    <main className="min-h-screen bg-background pt-36 pb-16">
      <div className="page-wrap">

        {/* Header */}
        <div className="page-intro"><p className="page-kicker">Plan your trip</p>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Explore Packages
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Discover curated journeys crafted for spiritual peace, weekend thrills, and family bonding.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">

          <aside className={styles.sidebar} aria-label="Package filters">
            <div ref={panel} className={`editorial-card bg-card rounded-3xl border border-border shadow-sm ${styles.panel}`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                  <SlidersHorizontal size={20} aria-hidden="true" />Filters
                </h3>
                <button type="button" className={styles.clear} onClick={clear}>
                  <RotateCcw size={14} aria-hidden="true" />Clear filters
                </button>
              </div>
              <label className={styles.search}>Search Destination
                <span>
                  <Search size={16} aria-hidden="true" />
                  <input type="search" placeholder="e.g. Somnath, Pune..." value={filters.search}
                    onChange={event => change({ search: event.target.value })} />
                </span>
              </label>
              <div className={styles.options}>
                <label>From date
                  <input type="date" value={filters.from} aria-invalid={invalid}
                    aria-describedby={invalid ? "date-error" : undefined}
                    onChange={event => change({ from: event.target.value })} />
                </label>
                <label>To date
                  <input type="date" value={filters.to} min={filters.from || undefined} aria-invalid={invalid}
                    aria-describedby={invalid ? "date-error" : undefined}
                    onChange={event => change({ to: event.target.value })} />
                </label>
                {invalid && <p id="date-error" role="alert">Choose a To date on or after the From date.</p>}
                <label>Season
                  <select value={filters.season} onChange={event => change({ season: event.target.value })}>
                    <option value="">All seasons</option>
                    <option>Winter</option>
                    <option>Summer</option>
                  </select>
                </label>
                <label className={styles.group}>
                  <input type="checkbox" checked={filters.group}
                    onChange={event => change({ group: event.target.checked })} />
                  Group Trips
                </label>
              </div>
              <fieldset>
                <legend className="text-sm font-semibold text-muted-foreground mb-2">Categories</legend>
                <div className={styles.categories}>
                  {categoriesList.map(category => (
                    <button type="button" key={category} aria-pressed={filters.category === category}
                      onClick={() => change({ category })}>
                      {category}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </aside>

          <div className="w-full min-w-0 flex-1">
            {!unavailable && !invalid && (
              <>
                <div ref={sorts} className={styles.order} role="group" aria-label="Sort packages">
                  {sortFields.map(field => {
                    const active = order.field === field;
                    const Arrow = !active ? ArrowUpDown : order.descending ? ArrowDown : ArrowUp;
                    const label = field === "Arrival" ? "Return date" : field === "Fare" ? "Starting fare" : field;
                    const next = toggleOrder(order, field);
                    return (
                      <button type="button" key={field} aria-pressed={active}
                        title={`${label} · Sort ${next.descending ? "descending" : "ascending"}`}
                        onClick={() => setOrder(next)}>
                        {field}<Arrow size={15} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
                <p className={styles.count} role="status">
                  {filteredPackages.length} {filteredPackages.length === 1 ? "tour" : "tours"}
                  {" · "}{orderDescriptions[order.field][Number(order.descending)]}
                </p>
              </>
            )}
            {unavailable ? (
              <div className="text-center py-20 bg-card rounded-3xl border border-border" role="status">
                <p className="text-gray-700 text-lg">We couldn’t load the tour dates. Please try again in a moment.</p>
                <button className="mt-4 text-primary font-bold hover:underline" onClick={() => window.location.reload()}>
                  Try again
                </button>
              </div>
            ) : invalid ? null : filteredPackages.length === 0 ? (
              <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-gray-300">
                <p className="text-muted-foreground text-lg">{tourPackages.length ? "No packages found matching your criteria." : "No upcoming departures are available. Please contact us for new dates."}</p>
                <button
                  onClick={clear}
                  className="mt-4 text-primary font-bold hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="package-results grid grid-cols-1 md:grid-cols-2 gap-6">
                <SponsoredItems slot="packages" packageIds={filteredPackages.map(pkg => pkg.id)}>
                {filteredPackages.map((pkg, index) => {
                  const first = pkg.departures?.[0];
                  const rating = ratings[pkg.id];
                  const url = "/packages/" + pkg.id + (first ? "?departure=" + first.date + "T" + first.time : "");
                  const whatsappMessage = encodeURIComponent(`Hello Ajay Patel, I want to enquire about ${pkg.title}${pkg.departureDates?.length ? " departing on " + pkg.departureDates[0] : ""}.`);
                  const whatsappLink = `${whatsapp}?text=${whatsappMessage}`;

                  return (
                    <motion.div
                      key={pkg.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      className="group editorial-card bg-card rounded-[2rem] border border-border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full"
                    >
                      <div className="package-visual">
                        <Link href={url} className="block">
                          <PackagePoster pkg={pkg} sizes="(min-width: 1280px) 480px, (min-width: 1024px) 36vw, (min-width: 768px) 50vw, 100vw" />
                        </Link>
                        <PackageMeta pkg={pkg} className="package-meta mx-6 mt-4" />
                      </div>

                      <div className="package-info flex min-w-0 flex-col px-6">
                        <Link href={url} className="shrink-0">
                          <h3 className="editorial-title text-gray-900 mb-3 group-hover:text-primary transition-colors line-clamp-2 min-h-[3.5rem]">
                            {pkg.title}
                          </h3>
                        </Link>

                        {rating && (
                          <p className={styles.rating}>
                            <Star size={15} fill="currentColor" aria-hidden="true" />
                            <strong>{rating.average.toFixed(1)}/5</strong>
                            <span> · {rating.count} route {rating.count === 1 ? "review" : "reviews"}</span>
                          </p>
                        )}

                        {pkg.description && (
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2 shrink-0">
                            {pkg.description}
                          </p>
                        )}

                        {/* Details List */}
                        <div className="package-facts space-y-2.5 mb-6 bg-background/80 p-4 rounded-2xl border border-border shrink-0">
                          <TravelDates pkg={pkg} expand />
                          {pkg.tripType === "Group" && <span className="tour-group-tag"><UsersRound size={14}/>Group trip</span>}
                          <div className="flex items-start gap-2.5 text-sm text-gray-700">
                            <Bus className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{pkg.vehicle}</span>
                          </div>

                          <div className="flex items-start gap-2.5 text-sm text-gray-700">
                            <Utensils className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <span className="line-clamp-1" title={pkg.inclusions.join(", ")}>{pkg.inclusions.join(", ")}</span>
                          </div>

                          {/* Optional Notes */}
                          {pkg.notes && (
                            <div className="flex items-start gap-2.5 text-xs text-muted-foreground pt-1">
                              <Info className="w-4 h-4 shrink-0" />
                              <span className="italic line-clamp-1" title={pkg.notes}>{pkg.notes}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="package-booking mt-auto flex flex-col gap-3 px-6 pb-6 pt-2">
                        {pkg.price.fares && pkg.price.fares.length > 1 ? (
                          <FareOptions fares={pkg.price.fares} />
                        ) : (
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-0.5">
                              Starting From
                            </p>
                            <p className="text-2xl font-black text-primary">
                              ₹{pkg.price.startingFrom.toLocaleString("en-IN")}
                            </p>
                            <p className="mt-0.5 text-sm font-medium text-slate-700 [overflow-wrap:anywhere]">
                              {pkg.price.details}
                            </p>
                          </div>
                        )}

                        <Link
                          href={whatsappLink}
                          target="_blank"
                          className="shrink-0 bg-primary text-center text-white px-5 py-3 rounded-xl text-sm font-bold shadow-md hover:bg-primary-dark transition-colors"
                        >
                          Book on WhatsApp
                        </Link>
                      </div>
                    </motion.div>
                  );
                })}
                </SponsoredItems>
              </div>
            )}
          </div>

        </div>
      </div>
    </main>
  );
}
