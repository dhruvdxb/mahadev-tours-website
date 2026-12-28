"use client";

import SponsorBanner from "@/components/SponsorBanner";
import FareOptions from "@/components/FareOptions";
import { whatsapp } from "@/lib/contact";
import { Fragment, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Search, SlidersHorizontal, Bus, Utensils, Info } from "lucide-react";
import Link from "next/link";
import { PackageMeta, PackagePoster } from "@/components/PackagePoster";
import type { TourPackage } from "@/data/packages";

const categoriesList = ["All", "Religious", "Monsoon", "Weekend Trip", "Family"];

export default function PackageList({ tourPackages, unavailable }: { tourPackages: TourPackage[]; unavailable?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredPackages = tourPackages
    .filter((pkg) => {
      const matchesSearch =
        pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.location.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" || pkg.categories.includes(selectedCategory);

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => a.title.localeCompare(b.title));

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

          {/* SIDEBAR FILTERS */}
          <aside className="w-full lg:w-1/4 shrink-0">
            <div className="editorial-card bg-card rounded-3xl p-6 border border-border shadow-sm sticky top-28">
              <div className="flex items-center gap-2 mb-6">
                <SlidersHorizontal className="w-5 h-5 text-gray-900" />
                <h3 className="text-lg font-bold text-gray-900">Filters</h3>
              </div>

              {/* Search Bar */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-muted-foreground mb-2">
                  Search Destination
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="e.g. Somnath, Pune..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-border bg-background text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              {/* Categories */}
              <div>
                <label className="block text-sm font-semibold text-muted-foreground mb-3">
                  Categories
                </label>
                <div className="flex flex-col gap-2">
                  {categoriesList.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`text-left px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                        selectedCategory === category
                          ? "bg-primary text-white shadow-md shadow-primary/20"
                          : "bg-card text-gray-600 border border-border hover:border-primary/50 hover:bg-background"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN GRID */}
          <div className="w-full min-w-0 flex-1">

            {unavailable ? (
              <div className="text-center py-20 bg-card rounded-3xl border border-border" role="status">
                <p className="text-gray-700 text-lg">We couldn’t load the tour dates. Please try again in a moment.</p>
                <button className="mt-4 text-primary font-bold hover:underline" onClick={() => window.location.reload()}>
                  Try again
                </button>
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-gray-300">
                <p className="text-muted-foreground text-lg">{tourPackages.length ? "No packages found matching your criteria." : "No upcoming departures are available. Please contact us for new dates."}</p>
                <button
                  onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}
                  className="mt-4 text-primary font-bold hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredPackages.map((pkg, index) => {
                  const whatsappMessage = encodeURIComponent(`Hello Ajay Patel, I want to enquire about ${pkg.title}${pkg.departureDates?.length === 1 ? " departing on " + pkg.departureDates[0] : ""}.`);
                  const whatsappLink = `${whatsapp}?text=${whatsappMessage}`;

                  return (
                    <Fragment key={pkg.id}>
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      className="group editorial-card bg-card rounded-[2rem] border border-border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full"
                    >
                      <Link href={`/packages/${pkg.id}`} className="block shrink-0">
                        <PackagePoster pkg={pkg} sizes="(min-width: 1280px) 400px, (min-width: 1024px) 36vw, (min-width: 768px) 50vw, 100vw" />
                      </Link>

                      <div className="flex flex-grow flex-col px-6 pb-6 pt-4">
                        <PackageMeta pkg={pkg} />
                        {/* Title (Forced to min-height so 1-line titles match 2-line titles) */}
                        <Link href={`/packages/${pkg.id}`} className="shrink-0">
                          <h3 className="editorial-title text-gray-900 mb-3 group-hover:text-primary transition-colors line-clamp-2 min-h-[3.5rem]">
                            {pkg.title}
                          </h3>
                        </Link>

                        {/* Optional Description (Forced to 2 lines max) */}
                        {pkg.description && (
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2 shrink-0">
                            {pkg.description}
                          </p>
                        )}

                        {/* Details List */}
                        <div className="space-y-2.5 mb-6 bg-background/80 p-4 rounded-2xl border border-border shrink-0">
                          <div className="flex items-start gap-2.5 text-sm text-gray-700">
                            <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <span className="font-medium line-clamp-1" title={pkg.departureDates?.join(", ")}>
                              {pkg.departureDates?.join(", ") || "Contact for dates"}
                            </span>
                          </div>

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

                        {/* Pricing and CTA (Forced to bottom, properly aligned) */}
                        <div className="mt-auto flex flex-col gap-3 pt-2">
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

                      </div>
                    </motion.div>
                    {index === Math.min(2, filteredPackages.length) - 1 && <SponsorBanner slot="packages" />}
                    </Fragment>
                  );
                })}
              </div>
            )}
            {(unavailable || !filteredPackages.length) && <SponsorBanner slot="packages" />}
          </div>

        </div>
      </div>
    </main>
  );
}
