"use client";

import { SponsoredItems } from "@/components/SponsorBanner";
import FareOptions from "@/components/FareOptions";
import { whatsapp } from "@/lib/contact";
import { useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Search, UsersRound, Bus, Utensils, Info, RotateCcw } from "lucide-react";
import Link from "next/link";
import { PackageMeta, PackagePoster } from "@/components/PackagePoster";
import type { TourPackage } from "@/data/packages";

import TravelDates from "@/components/TravelDates";
import { emptyFilters, filterPackages, indiaClock } from "@/lib/tour-feed";

const readTime = () => indiaClock();
const serverTime = () => ""; // The server has already filtered the feed in IST.
function subscribe(update: () => void) {
  const timer = window.setInterval(update, 15000);
  document.addEventListener("visibilitychange", update);
  return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); };
}

const categoriesList = ["All", "Religious", "Monsoon", "Weekend Trip", "Family"];

export default function PackageList({ tourPackages, unavailable }: { tourPackages: TourPackage[]; unavailable?: boolean }) {
  const [filters, setFilters] = useState(emptyFilters);
  const change = (values: Partial<typeof filters>) => setFilters(previous => ({...previous,...values}));
  const clock = useSyncExternalStore(subscribe, readTime, serverTime);
  const filteredPackages = filterPackages(tourPackages, filters, clock);
  const invalid = !!(filters.from && filters.to && filters.from > filters.to);
  const clear = () => setFilters(emptyFilters);

  return (
    <main className="min-h-screen bg-background pt-36 pb-16">
      <div className="page-wrap tour-browser">
        <div className="tour-heading">
          <div><p className="page-kicker">Plan your trip</p><h1>Explore Packages</h1></div>
          <p role="status">{!unavailable && !invalid && <>{filteredPackages.length} {filteredPackages.length === 1 ? "tour" : "tours"} · Earliest departure first</>}</p>
        </div>
        <section aria-label="Package filters" className="tour-filters">
          <div className="tour-controls">
            <label>Destination
              <span><Search size={17} aria-hidden="true"/><input type="search" placeholder="Search tours or places" value={filters.search} onChange={e=>change({search:e.target.value})}/></span>
            </label>
            <label>From date<input type="date" value={filters.from} aria-invalid={invalid}
              onChange={e=>change({from:e.target.value})}/></label>
            <label>To date<input type="date" value={filters.to} min={filters.from || undefined} aria-invalid={invalid}
              onChange={e=>change({to:e.target.value})}/></label>
            <label>Season<select value={filters.season} onChange={e=>change({season:e.target.value})}>
              <option value="">All seasons</option><option>Winter</option><option>Summer</option>
            </select></label>
            <button type="button" aria-pressed={filters.group} className="group-trips" onClick={()=>change({group:!filters.group})}>
              <UsersRound size={18} aria-hidden="true"/>Group Trips
            </button>
          </div>
          {invalid && <p role="alert">Choose a To date on or after the From date.</p>}
          <div className="tour-categories" role="group" aria-label="Categories">
            {categoriesList.map(category => <button key={category} aria-pressed={filters.category===category}
              onClick={()=>change({category})}>{category}</button>)}
            <button className="clear-tours" onClick={clear}><RotateCcw size={14}/>Clear filters</button>
          </div>
        </section>
        <div>
          <div className="w-full min-w-0 flex-1">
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
              <div className="package-results grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <SponsoredItems slot="packages">
                {filteredPackages.map((pkg, index) => {
                  const first = pkg.departures?.[0];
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
                          <PackagePoster pkg={pkg} sizes="(min-width: 1280px) 33vw, (min-width: 1024px) 46vw, (min-width: 768px) 50vw, 100vw" />
                        </Link>
                        <PackageMeta pkg={pkg} className="package-meta mx-6 mt-4" />
                      </div>

                      <div className="package-info flex min-w-0 flex-col px-6">
                        <Link href={url} className="shrink-0">
                          <h3 className="editorial-title text-gray-900 mb-3 group-hover:text-primary transition-colors line-clamp-2 min-h-[3.5rem]">
                            {pkg.title}
                          </h3>
                        </Link>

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
