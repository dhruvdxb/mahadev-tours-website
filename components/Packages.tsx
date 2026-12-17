"use client";

import { whatsapp } from "@/lib/contact";
import { motion } from "framer-motion";
import { Calendar, Bus, Utensils, Info, ArrowRight } from "lucide-react";
import Link from "next/link";
import { PackageMeta, PackagePoster } from "@/components/PackagePoster";
import type { TourPackage } from "@/data/packages";

export default function Packages({ tourPackages, featured }: {
  tourPackages: TourPackage[];
  featured: number[];
}) {
  const displayedPackages = [
    ...featured.flatMap(id => tourPackages.filter(t => t.id === id)),
    ...tourPackages.filter(t => !featured.includes(t.id)),
  ].slice(0, 3);
  if (!displayedPackages.length) return null;

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4">
              Upcoming Departures
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Explore our handpicked spiritual journeys and monsoon getaways.
            </p>
          </div>
        </div>

        {/* Dynamic Grid: Maps through the 3 specific packages */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayedPackages.map((pkg, index) => {
            const whatsappMessage = encodeURIComponent(`Hello Ajay Patel, I want to enquire about ${pkg.title}${pkg.departureDates?.length === 1 ? " departing on " + pkg.departureDates[0] : ""}.`);
            const whatsappLink = `${whatsapp}?text=${whatsappMessage}`;

            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="group bg-card rounded-[2rem] border border-border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full"
              >
                <Link href={`/packages/${pkg.id}`} className="block shrink-0">
                  <PackagePoster pkg={pkg} sizes="(min-width: 1280px) 360px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" />
                </Link>

                <div className="flex flex-grow flex-col px-6 pb-6 pt-4">
                  <PackageMeta pkg={pkg} />
                  {/* Title (Forced to min-height so 1-line titles match 2-line titles) */}
                  <h3 className="text-xl font-bold text-gray-900 leading-tight mb-3 group-hover:text-primary transition-colors line-clamp-2 min-h-[3.5rem] shrink-0">
                    <Link href={`/packages/${pkg.id}`}>{pkg.title}</Link>
                  </h3>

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
                  <div className="mt-auto pt-2 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-0.5">
                        Starting From
                      </p>
                      <p className="text-2xl font-black text-primary">
                        ₹{pkg.price.startingFrom.toLocaleString("en-IN")}
                      </p>
                      {/* Truncated price details so it stays on one line */}
                      <p className="text-xs text-muted-foreground font-medium mt-0.5 truncate pr-2" title={pkg.price.details}>
                        {pkg.price.details}
                      </p>
                    </div>

                    <Link
                      href={whatsappLink}
                      target="_blank"
                      className="shrink-0 bg-primary text-white px-5 py-3 rounded-xl text-sm font-bold shadow-md hover:bg-primary-dark transition-colors whitespace-nowrap"
                    >
                      Book on WhatsApp
                    </Link>
                  </div>

                </div>
              </motion.div>
            );
          })}
        </div>

        {/* View All Packages Button */}
        <div className="mt-16 flex justify-center">
          <Link
            href="/packages"
            className="group flex items-center gap-2 bg-transparent border-2 border-primary text-primary px-8 py-3.5 rounded-full text-base font-bold hover:bg-primary hover:text-white transition-all duration-300 hover:scale-105"
          >
            View All Packages
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>
    </section>
  );
}