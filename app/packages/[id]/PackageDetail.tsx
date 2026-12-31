"use client";

import Breadcrumbs from "@/components/Breadcrumbs";
import { SponsoredItems } from "@/components/SponsorBanner";
import ItineraryPdf from "@/components/ItineraryPdf";
import BrandLogo from "@/components/BrandLogo";
import FareOptions from "@/components/FareOptions";
import { whatsapp } from "@/lib/contact";
import { packageShareUrl } from "@/lib/share-metadata";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PackageMeta, PackagePoster } from "@/components/PackagePoster";
import { motion, AnimatePresence } from "framer-motion";
import { cancellationTerms } from "@/lib/booking-terms";
import type { TourPackage } from "@/data/packages";
import {
  Share,
  Bus,
  Bed,
  Utensils,
  Map,
  UserCheck,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  FileText,
  Phone,
  Image as ImageIcon,
  X,
  ChevronLeft,
  ChevronRight,
  HelpCircle
} from "lucide-react";

// --- DATA (Generic FAQs) ---
const generalFaqs = [
  {
    question: "How do I confirm my booking?",
    answer: "To confirm your booking, simply click the 'Book Now' or 'Send Enquiry' button to chat with us on WhatsApp. We require a minimal advance payment to secure your seat."
  },
  {
    question: "Are the meals provided pure vegetarian?",
    answer: "Yes! For all our religious and family tour packages that include meals, we provide strictly pure vegetarian food."
  },
  {
    question: "Can I choose my seat on the bus?",
    answer: "Seat numbers are allocated on a first-come, first-served basis once the advance payment is received. Let us know your preference on WhatsApp and we will do our best to accommodate you!"
  },
  {
    question: "What is your cancellation policy?",
    answer: cancellationTerms.map(({ when, policy }) => `${when} — ${policy}`).join(" ")
  }
];

export default function PackageDetail({ pkg, tourPackages, guide }: {
  guide?: { href: string; label: string };
  pkg: TourPackage;
  tourPackages: TourPackage[];
}) {
  const [pdfOpen, setPdfOpen] = useState(false);
  const [departure, setDeparture] = useState(pkg.departureDates?.[0] ?? "");
  // States
  const [expandedDay, setExpandedDay] = useState<string | null>(pkg.itinerary?.find(d => d.day === "Day 1")?.day ?? pkg.itinerary?.[0]?.day ?? null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const packageGallery = pkg.gallery?.length ? pkg.gallery : [pkg.image];

  // Helper Functions
  const toggleDay = (day: string) => setExpandedDay(expandedDay === day ? null : day);
  const toggleFaq = (index: number) => setExpandedFaq(expandedFaq === index ? null : index);
  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % packageGallery.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + packageGallery.length) % packageGallery.length);

  // Links & Meta
  const whatsappMessage = encodeURIComponent(`Hello Ajay Patel, I want to enquire about ${pkg.title}${departure ? " departing on " + departure : ""}.`);
  const whatsappLink = `${whatsapp}?text=${whatsappMessage}`;
  const shareTitle = encodeURIComponent(`${pkg.title} · ${pkg.duration} · From ₹${pkg.price.startingFrom.toLocaleString("en-IN")} with Mahadev Tour & Travels. See dates and itinerary`);
  const shareUrl = encodeURIComponent(packageShareUrl(pkg.id));

  // Related Packages Filter
  const relatedPackages = tourPackages
    .filter((p) => p.id !== pkg.id)
    .sort((a, b) => {
      const aMatch = a.categories.some(c => pkg.categories.includes(c)) ? 1 : 0;
      const bMatch = b.categories.some(c => pkg.categories.includes(c)) ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 2);

  return (
    <main className="min-h-screen bg-background pt-28 pb-32 lg:pb-16 text-gray-900 relative print:pt-0 print:pb-0">
      {pdfOpen && <ItineraryPdf pkg={pkg} departure={departure} onClose={() => setPdfOpen(false)} />}
      <article className="tour-printout hidden print:block">
        <BrandLogo className="mb-4 w-40" />
        <h2 className="text-2xl font-bold">{pkg.title}</h2>
        <p>Mahadev Tour &amp; Travels</p>
        <p className="my-3">{pkg.location} · {pkg.vehicle} · {pkg.duration}</p>
        <p>{departure}</p>
        {pkg.pickup && <p>Pickup at {pkg.pickup}</p>}
        <p className="text-lg font-bold">{pkg.price.fares && pkg.price.fares.length > 1 ? pkg.price.details :
          `From ₹${pkg.price.startingFrom.toLocaleString("en-IN")} · ${pkg.price.details}`}</p>
        <p className="mt-3">{pkg.description}</p>
        <p>{pkg.inclusions.join(", ")}</p>
        <p>{pkg.notes}</p>
        {pkg.itinerary?.map(d => <div className="mt-4 break-inside-avoid" key={d.day}>
          <h2 className="font-bold">{d.day} · {d.title}</h2><p>{d.details}</p>
        </div>)}
      </article>
      <div className="page-wrap print:hidden">

        <Breadcrumbs section="Tour packages" href="/packages" current={pkg.title} />
        {/* Top Navigation Tabs */}
        <div className="flex gap-6 border-b border-border mb-8 pb-4 text-sm font-semibold text-muted-foreground overflow-x-auto whitespace-nowrap">
          <span className="text-primary border-b-2 border-primary pb-4 -mb-[18px]">About</span>
          <a href="#dates" className="hover:text-gray-900 transition-colors">Dates</a>
          <a href="#itinerary" className="hover:text-gray-900 transition-colors">Itinerary</a>
          <a href="#inclusions" className="hover:text-gray-900 transition-colors">Inclusions</a>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">

          {/* LEFT COLUMN - Main Content */}
          <div className="w-full min-w-0 lg:flex-[2] flex flex-col gap-6">

            <button
              type="button"
              onClick={() => setIsGalleryOpen(true)}
              className="w-full rounded-2xl border border-border bg-card shadow-sm hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              <PackagePoster pkg={pkg} sizes="(min-width: 1152px) 700px, (min-width: 1024px) 66vw, 100vw" preload />
              <span className="flex items-center justify-center gap-2 py-3 text-sm font-bold text-primary-dark">
                <ImageIcon className="size-4" aria-hidden="true" />
                View Gallery ({packageGallery.length})
              </span>
            </button>

            <SponsoredItems slot="details">
            {/* Header Card */}
            <div className="editorial-card bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border">
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-muted text-gray-600 text-xs font-bold px-2 py-1 rounded">
                  {pkg.categories[0]}
                </span>
                <span className="text-muted-foreground font-medium text-sm">
                  • {pkg.duration}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                {pkg.title}
              </h1>

              {pkg.price.fares && pkg.price.fares.length > 1 && (
                <div className="mb-5 lg:hidden">
                  <FareOptions fares={pkg.price.fares} />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1.5 bg-background border border-border px-3 py-1.5 rounded-lg">
                    <Map className="w-4 h-4 text-primary" /> {pkg.location}
                  </span>
                  <span className="flex items-center gap-1.5 bg-background border border-border px-3 py-1.5 rounded-lg">
                    <Bus className="w-4 h-4 text-primary" /> {pkg.vehicle}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button aria-haspopup="dialog" onClick={() => setPdfOpen(true)}
                    className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg font-medium text-sm hover:opacity-90">
                    <FileText className="w-4 h-4" /> Itinerary PDF
                  </button>
                  <a
                    href={`https://wa.me/?text=${shareTitle}%20${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-background font-medium text-sm transition-colors shadow-sm text-gray-700"
                  >
                    <Share className="w-4 h-4" /> Share link
                  </a>
                </div>
              </div>
            </div>

            <section id="dates" className="scroll-mt-28 editorial-card bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border">
              {pkg.description && <p className="mb-5 text-gray-700">{pkg.description}</p>}
              <h2 className="text-xl font-bold mb-4">Departure dates</h2>
              {!pkg.departureDates?.length && <p className="mb-3 text-muted-foreground">Contact us for upcoming departure dates.</p>}
              <div className="flex flex-wrap gap-2">
                {pkg.departureDates?.map(date => (
                  <button key={date} aria-pressed={departure === date} onClick={() => setDeparture(date)}
                    className={`rounded-xl border px-4 py-2 text-sm font-semibold ${departure === date ? "bg-primary text-white border-primary" : "text-gray-700 border-border"}`}>
                    {date}
                  </button>
                ))}
              </div>
              {pkg.pickup && <p className="mt-4 text-gray-700">Pickup at {pkg.pickup}</p>}
              {pkg.notes && <p className="mt-3 text-sm text-gray-600 whitespace-pre-line">{pkg.notes}</p>}
            </section>

            {/* Inclusions Card */}
            <div id="inclusions" className="scroll-mt-28 editorial-card bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border">
              <h2 className="font-bold text-lg mb-4 text-gray-900">What’s Included</h2>
              {!pkg.inclusions.length && <p>Contact us for the inclusions.</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-4">
                {pkg.inclusions.map((inclusion, idx) => (
                  <div key={idx} className="flex items-center gap-3 font-medium text-gray-700 text-sm md:text-base">
                    {inclusion.toLowerCase().includes("bus") || inclusion.toLowerCase().includes("travelling") ? <Bus className="w-5 h-5 text-muted-foreground" /> :
                     inclusion.toLowerCase().includes("stay") ? <Bed className="w-5 h-5 text-muted-foreground" /> :
                     inclusion.toLowerCase().includes("meal") || inclusion.toLowerCase().includes("breakfast") ? <Utensils className="w-5 h-5 text-muted-foreground" /> :
                     inclusion.toLowerCase().includes("leader") ? <UserCheck className="w-5 h-5 text-muted-foreground" /> :
                     <Map className="w-5 h-5 text-muted-foreground" />}
                    {inclusion}
                  </div>
                ))}
              </div>
            </div>

            {/* Itinerary Accordion Card */}
            {!!pkg.itinerary?.length && (
              <div id="itinerary" className="scroll-mt-28 editorial-card bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Itinerary</h2>
                  <div className="flex flex-wrap gap-2">
                    <button aria-haspopup="dialog" onClick={() => setPdfOpen(true)} className="text-sm border border-border text-gray-600 px-3 py-1.5 rounded-lg flex items-center gap-2 hover:bg-background shadow-sm transition-colors">
                      <FileText className="w-4 h-4 text-primary" /> Itinerary PDF
                    </button>
                    <button
                      onClick={() => setExpandedDay(null)}
                      className="text-sm border border-border text-gray-600 px-3 py-1.5 rounded-lg flex items-center gap-2 hover:bg-background shadow-sm transition-colors"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-4 border-l-2 border-teal-100 pl-4 sm:pl-6">
                  {pkg.itinerary.map((day) => (
                    <div key={day.day} className="border border-border rounded-xl overflow-hidden bg-background/50">
                      <button
                        aria-expanded={expandedDay === day.day}
                        onClick={() => toggleDay(day.day)}
                        className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4 font-bold text-gray-900">
                          <span className="bg-primary text-white px-3 py-1 rounded-full shrink-0 text-sm shadow-sm">
                            {day.day}
                          </span>
                          {day.title}
                        </div>
                        {expandedDay === day.day ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                      </button>

                      {expandedDay === day.day && (
                        <div className="p-4 pt-0 sm:pl-20 text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                          {day.details}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {guide && (
              <Link href={guide.href} className="block rounded-2xl border border-teal-100 bg-teal-50 px-5 py-4 font-semibold text-primary-dark hover:underline">
                {guide.label} →
              </Link>
            )}

            {/* FAQs Section */}
            <div className="editorial-card bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-muted p-2 rounded-lg">
                  <HelpCircle className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Frequently Asked Questions</h2>
              </div>

              <div className="flex flex-col gap-3">
                {generalFaqs.map((faq, index) => (
                  <div key={index} className="border border-border rounded-xl overflow-hidden">
                    <button
                      aria-expanded={expandedFaq === index}
                      onClick={() => toggleFaq(index)}
                      className={`w-full flex items-center justify-between p-4 text-left transition-colors ${
                        expandedFaq === index ? "bg-muted/60" : "hover:bg-background"
                      }`}
                    >
                      <span className={`font-semibold ${expandedFaq === index ? "text-primary-dark" : "text-gray-900"}`}>
                        {faq.question}
                      </span>
                      {expandedFaq === index ? (
                        <ChevronUp className="w-5 h-5 text-primary shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                      )}
                    </button>

                    {expandedFaq === index && (
                      <div className="p-4 pt-0 text-gray-600 text-sm leading-relaxed bg-muted/60">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <Link href="/terms-and-conditions" className="mt-5 inline-flex py-1 text-sm font-semibold text-primary-dark underline underline-offset-4 hover:text-primary">
                Read the full Terms &amp; Conditions
              </Link>
            </div>

            </SponsoredItems>
          </div>

          {/* RIGHT COLUMN - Sticky Sidebar (Hidden on Mobile) */}
          <div className="hidden lg:block w-full min-w-0 lg:flex-1">
            <div className="sticky top-28 flex flex-col gap-6">

              {/* Pricing & Booking Card */}
              <div className="bg-card rounded-2xl shadow-xl shadow-gray-200/50 border border-border overflow-hidden">
                {pkg.price.oldPrice && (
                  <div className="bg-muted text-primary-dark text-xs font-bold text-center py-2 flex items-center justify-center gap-1.5 border-b border-border">
                    <UserCheck className="w-4 h-4" /> Save ₹{(pkg.price.oldPrice - pkg.price.startingFrom).toLocaleString("en-IN")}
                  </div>
                )}

                <div className="p-6">
                  {pkg.price.fares && pkg.price.fares.length > 1 ? (
                    <div className="mb-6">
                      <FareOptions fares={pkg.price.fares} />
                      {pkg.price.oldPrice && (
                        <div className="mt-2 text-right text-sm text-muted-foreground line-through">₹ {pkg.price.oldPrice.toLocaleString("en-IN")}</div>
                      )}
                    </div>
                  ) : (
                    <div className="flex justify-between items-start mb-6">
                      <span className="text-muted-foreground font-medium">Starting from</span>
                      <div className="text-right">
                        <div className="text-3xl font-black text-gray-900">₹ {pkg.price.startingFrom.toLocaleString("en-IN")}</div>
                        {pkg.price.oldPrice && (
                          <div className="text-muted-foreground line-through text-sm font-medium">₹ {pkg.price.oldPrice.toLocaleString("en-IN")}</div>
                        )}
                        <div className="mt-1 text-base font-medium text-slate-700 [overflow-wrap:anywhere]">{pkg.price.details}</div>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-border pt-4 mb-6 text-center text-sm text-gray-600 leading-relaxed">
                    {pkg.location} Package with {pkg.vehicle}<br />
                    <span className="font-semibold text-gray-900">{pkg.duration}</span>
                  </div>

                  <Link href={whatsappLink} target="_blank" rel="noopener noreferrer" className="block text-center w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 text-lg">
                      Send Enquiry
                  </Link>
                </div>
              </div>

              {/* Private Trips & Support Card */}
              <div className="bg-card rounded-2xl shadow-sm border border-border p-6 flex flex-col gap-4">
                <h3 className="font-bold text-lg text-gray-900 leading-tight">
                  Private Trips Available <br />
                  <span className="text-muted-foreground font-medium text-sm">for Group of 2+ Travellers</span>
                </h3>

                <a href={`${whatsapp}?text=${encodeURIComponent("Please call me about " + pkg.title + " " + departure)}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-2.5 border border-border rounded-xl font-medium text-gray-700 hover:bg-background transition-colors shadow-sm">
                  <Phone className="w-4 h-4 text-muted-foreground" /> Request a Callback
                </a>

                <div className="grid grid-cols-2 gap-3 mt-2">
                  <Link href={whatsappLink} target="_blank" className="flex items-center justify-center gap-2 py-2.5 border border-border rounded-xl font-medium text-[#25D366] hover:bg-green-50 transition-colors text-sm shadow-sm">
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </Link>
                  <button aria-haspopup="dialog" onClick={() => setPdfOpen(true)} className="flex items-center justify-center gap-2 py-2.5 border border-border rounded-xl font-medium text-gray-700 hover:bg-background transition-colors text-sm shadow-sm">
                    <FileText className="w-4 h-4 text-primary" /> Itinerary PDF
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* RELATED PACKAGES SECTION */}
        {relatedPackages.length > 0 && (
          <div className="mt-16 border-t border-border pt-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">You Might Also Like</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedPackages.map((relatedPkg) => (
                <Link
                  href={`/packages/${relatedPkg.id}`}
                  key={relatedPkg.id}
                  className="group bg-card rounded-2xl border border-border overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
                >
                  <PackagePoster pkg={relatedPkg} sizes="(min-width: 1152px) 520px, (min-width: 768px) 50vw, 100vw" />
                  <div className="flex flex-grow flex-col px-5 pb-5 pt-4">
                    <PackageMeta pkg={relatedPkg} />
                    <h3 className="text-lg font-bold text-gray-900 leading-tight mb-2 group-hover:text-primary transition-colors">
                      {relatedPkg.title}
                    </h3>
                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Starting From</p>
                        <p className="text-lg font-black text-gray-900">₹{relatedPkg.price.startingFrom.toLocaleString("en-IN")}</p>
                      </div>
                      <span className="text-primary font-semibold text-sm flex items-center gap-1">
                        View <span className="hidden sm:inline">Package</span> →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* MOBILE STICKY BOTTOM BOOKING BAR */}
      <div className="print:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4 lg:hidden z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between gap-4 max-w-md mx-auto">
          <div>
            <p className="text-xs text-muted-foreground font-medium">Starting from</p>
            <p className="text-xl font-bold text-gray-900">₹{pkg.price.startingFrom.toLocaleString("en-IN")}</p>
          </div>
          <Link href={whatsappLink} target="_blank" className="flex-1">
            <button className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Book Now
            </button>
          </Link>
        </div>
      </div>

      {/* FULLSCREEN GALLERY LIGHTBOX */}
      <AnimatePresence>
        {isGalleryOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="print:hidden fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col items-center gap-3 p-3 md:p-5"
          >
            <button
              type="button"
              aria-label="Close gallery"
              onClick={() => setIsGalleryOpen(false)}
              className="self-end shrink-0 text-white p-2 bg-background/10 rounded-full hover:bg-background/20"
            >
              <X className="size-7" />
            </button>

            <div className="relative min-h-0 w-full max-w-7xl flex-1">
              <Image
                unoptimized={packageGallery[currentImageIndex].startsWith("https://") || packageGallery[currentImageIndex].startsWith("/api/")}
                src={packageGallery[currentImageIndex]}
                alt={`${pkg.title} Gallery Image ${currentImageIndex + 1}`}
                fill
                style={{ objectFit: "contain" }}
                sizes="100vw"
                loading="eager"
              />
            </div>

            {packageGallery.length > 1 && (
              <div className="flex shrink-0 items-center gap-5 text-white">
                <button type="button" aria-label="Previous image" onClick={prevImage}
                  className="rounded-full bg-background/10 p-2 hover:bg-background/20">
                  <ChevronLeft className="size-7" />
                </button>
                <span aria-live="polite" className="font-medium tabular-nums">
                  {currentImageIndex + 1} / {packageGallery.length}
                </span>
                <button type="button" aria-label="Next image" onClick={nextImage}
                  className="rounded-full bg-background/10 p-2 hover:bg-background/20">
                  <ChevronRight className="size-7" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </main>
  );
}
