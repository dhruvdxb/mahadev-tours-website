"use client";

import { whatsapp } from "@/lib/contact";
import SponsorBanner, { SponsoredItems } from "@/components/SponsorBanner";
import { motion } from "framer-motion";
import { CheckCircle2, MessageCircle } from "lucide-react";
import Link from "next/link";

import type { Vehicle } from "@/lib/showcase";

export default function Fleet({ fleet, unavailable }: { fleet: Vehicle[]; unavailable?: boolean }) {
  return (
    <main className="min-h-screen bg-background pt-32 pb-20">
      <div className="page-wrap">

        {/* Header Section */}
        <div className="page-intro"><p className="page-kicker">Private hire</p>
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6"
          >
            Our Fleet & Vehicles
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg text-muted-foreground leading-relaxed"
          >
            Travel in safety and luxury. Our well-maintained coaches ensure a relaxing and comfortable ride for every journey.
          </motion.p>
        </div>

        {/* Fleet List */}
        <div className="space-y-12">
          {!fleet.length && <p className="text-center text-gray-600">{unavailable ? "Vehicles are temporarily unavailable. Please try again." : "No vehicles are currently listed."}</p>}
          <SponsoredItems slot="vehicles">
          {fleet.map((vehicle, index) => {
            const whatsappMessage = encodeURIComponent(`Hello Ajay Patel, I want to inquire about renting the ${vehicle.name}.`);
            const whatsappLink = `${whatsapp}?text=${whatsappMessage}`;

            return (
              <motion.div
                key={vehicle.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.6, delay: Math.min(index, 4) * 0.1 }}
                className="editorial-card bg-card rounded-[2rem] border border-border shadow-sm hover:shadow-lg transition-all duration-300 p-6 md:p-8 flex flex-col lg:flex-row gap-8 lg:gap-12 items-center group"
              >

                {/* Left Side: Image */}
                <div className="relative w-full lg:w-5/12 h-[300px] md:h-[400px] rounded-3xl overflow-hidden bg-muted shrink-0">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Floating Badge */}
                  {vehicle.badge && <div className="absolute top-4 left-4 bg-card/90 backdrop-blur-md text-gray-900 text-xs font-bold px-4 py-2 rounded-full shadow-sm">
                    {vehicle.badge}
                  </div>}
                </div>

                {/* Right Side: Content */}
                <div className="w-full lg:w-7/12 flex flex-col h-full justify-center">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4 group-hover:text-primary transition-colors">
                    {vehicle.name}
                  </h2>
                  {vehicle.capacity && <p className="mb-3 font-semibold text-primary">{vehicle.capacity} seats</p>}

                  <p className="text-gray-600 leading-relaxed mb-8">
                    {vehicle.description}
                  </p>

                  {/* Features Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    {vehicle.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                        <span className="text-sm font-medium text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Recommended For Box */}
                  {vehicle.recommended && <div className="bg-background border border-border rounded-2xl p-5 mb-8">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                      Recommended For
                    </p>
                    <p className="text-sm font-semibold text-gray-800">
                      {vehicle.recommended}
                    </p>
                  </div>}

                  {/* CTA Button */}
                  <div>
                    <Link
                      href={whatsappLink}
                      target="_blank"
                      className="inline-flex items-center justify-center gap-2 bg-primary text-white px-8 py-3.5 rounded-xl text-sm font-bold shadow-md hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Inquire About This Vehicle
                    </Link>
                  </div>
                </div>

              </motion.div>
            );
          })}
          </SponsoredItems>
        </div>
        <SponsorBanner slot="vehicles" />
      </div>
    </main>
  );
}
