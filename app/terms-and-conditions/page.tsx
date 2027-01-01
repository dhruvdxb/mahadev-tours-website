import { SponsoredItems } from "@/components/SponsorBanner";
import type { Metadata } from "next";
import { siteUrl } from "@/lib/seo";
import Link from "next/link";
import {
  BusFront, CalendarDays, ChevronDown, ChevronRight, ClipboardCheck,
  MapPinned, MessageCircle, Phone, ReceiptText, Tickets,
} from "lucide-react";
import { cancellationTerms } from "@/lib/booking-terms";
import { primary, whatsapp } from "@/lib/contact";

export const metadata: Metadata = {
  alternates:{canonical:siteUrl+"/terms-and-conditions"},
  title: "Terms & Conditions | Mahadev Tour & Travels",
  description: "Read our tour booking, seat allocation, cancellation and advance refund policies. Find out what to confirm before booking a tour or hiring a vehicle in Surat.",
};

const textLink = "font-semibold text-primary-dark underline underline-offset-4 hover:text-primary";
const sections = [
  {
    id: "booking",
    title: "Booking & payment",
    icon: ClipboardCheck,
    content: (
      <>
        <p>Choose a <Link className={textLink} href="/packages">tour package</Link> and departure date, then contact us to check availability. An enquiry alone does not reserve a seat.</p>
        <p>We require an advance payment to secure your seat. Before paying, confirm the total fare, advance amount and balance due date with our team. Keep your payment receipt and booking confirmation.</p>
      </>
    ),
  },
  {
    id: "inclusions",
    title: "Fares & inclusions",
    icon: ReceiptText,
    content: (
      <>
        <p>Check the fare for your chosen date and berth. Upper and lower berths may have different prices. Your package lists the meals, accommodation and transport included in the fare.</p>
        <p>Where the itinerary says “at your own cost”, you pay those expenses separately. Check sightseeing, entry fees and local transport with us before booking.</p>
      </>
    ),
  },
  {
    id: "cancellations",
    title: "Cancellations & refunds",
    icon: CalendarDays,
    content: (
      <>
        <p>To cancel a tour, <a className={textLink} href={primary.href}>call us</a> or <a className={textLink} href={whatsapp} target="_blank" rel="noreferrer">message us on WhatsApp</a> with the booking name, tour and departure date. Ask us to confirm your cancellation in writing.</p>
        <dl className="divide-y divide-teal-900/10 rounded-xl bg-teal-50/70 px-5">
          {cancellationTerms.map(({ when, policy }) => (
            <div key={when} className="py-4">
              <dt className="font-bold text-primary-dark">{when}</dt>
              <dd className="mt-1">{policy}</dd>
            </div>
          ))}
        </dl>
        <p>For the refund amount, any deductions and the expected payment date, please contact our team with your booking details.</p>
      </>
    ),
  },
  {
    id: "departure",
    title: "Seats, pickup & itinerary",
    icon: MapPinned,
    content: (
      <>
        <p>We assign seats in the order we receive advance payments. Tell us your preferred seat or berth when booking. Availability will determine whether we can accommodate your request.</p>
        <p>Check your pickup point and reporting time before leaving home. For overnight tours, the bus may leave the evening before the first day of sightseeing.</p>
        <p>To request a date change, send us your original and preferred departure dates. Check availability and any difference in fare before changing your booking.</p>
        <p>Weather, road closures or temple opening hours can affect the route and timing. If your departure or itinerary changes, contact us to confirm the revised arrangements and your options.</p>
      </>
    ),
  },
  {
    id: "vehicle-hire",
    title: "Vehicle hire",
    icon: BusFront,
    content: (
      <p>For a <Link href="/vehicles" className={textLink}>private vehicle booking</Link>, confirm the route, pickup time, passenger count and total fare with us. Ask whether the quote includes tolls, parking and driver expenses. Check the cancellation terms for your vehicle hire separately from the tour policy above.</p>
    ),
  },
  {
    id: "support",
    title: "Questions & complaints",
    icon: MessageCircle,
    content: (
      <>
        <p>Contact Mahadev Tour &amp; Travels in Surat with your booking name, travel date and a description of the issue. Include your booking reference if you have one.</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <a className="inline-flex items-center gap-2 font-semibold text-primary-dark hover:underline" href={primary.href}><Phone aria-hidden="true" className="size-4" />{primary.label}</a>
          <Link className={textLink} href="/contact">Email &amp; office details</Link>
        </div>
      </>
    ),
  },
];

function Contents() {
  return (
    <nav aria-label="Terms sections">
      <ol className="space-y-1">
        {sections.map(({ id, title }, index) => (
          <li key={id}>
            <a href={`#${id}`} className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-teal-50 hover:text-primary-dark focus-visible:outline-primary">
              <span className="text-xs font-semibold tabular-nums text-primary" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background pb-24 pt-20 text-gray-900 print:bg-white print:py-0">
      <header className="border-b border-border bg-white">
        <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm text-slate-600 print:hidden">
            <Link href="/" className="font-medium text-primary-dark hover:underline">Home</Link>
            <ChevronRight aria-hidden="true" className="size-4" />
            <span aria-current="page">Terms &amp; Conditions</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Terms &amp; Conditions</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">What to check before booking a tour or hiring a vehicle with Mahadev Tour &amp; Travels, and how to change or cancel your plans.</p>
          <p className="mt-4 text-sm text-slate-600">Last updated <time dateTime="2026-12-18">18 December 2026</time></p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl items-start gap-5 px-4 pt-6 sm:px-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10 lg:pt-10 print:block">
        <aside className="sticky top-28 hidden rounded-2xl border border-border bg-card p-4 lg:block print:hidden">
          <h2 className="px-2 pb-3 pt-2 font-bold">On this page</h2>
          <Contents />
          <div className="mt-4 border-t border-border px-2 pt-5 pb-2">
            <Link href="/packages" className="inline-flex items-center gap-2 text-sm font-bold text-primary-dark hover:underline">
              <Tickets aria-hidden="true" className="size-4" /> Explore tour packages
            </Link>
          </div>
        </aside>
        <details className="group rounded-xl border border-border bg-card px-4 lg:hidden print:hidden">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold text-primary-dark [&::-webkit-details-marker]:hidden">
            On this page <ChevronDown aria-hidden="true" className="size-5 group-open:rotate-180" />
          </summary>
          <div className="pb-3"><Contents /></div>
        </details>

        <article className="divide-y divide-border rounded-2xl border border-border bg-card px-5 sm:px-9 print:border-0">
<SponsoredItems slot="terms">
          {sections.map(({ id, title, icon: Icon, content }) => (
            <section key={id} id={id} aria-labelledby={id + "-title"} className="scroll-mt-28 py-7 sm:py-9 print:break-inside-avoid">
              <h2 id={id + "-title"} className="flex items-center gap-3 text-xl font-bold tracking-tight sm:text-2xl">
                <Icon aria-hidden="true" className="size-6 shrink-0 text-primary" strokeWidth={1.8} /> {title}
              </h2>
              <div className="mt-4 space-y-3 text-base leading-7 text-slate-700">{content}</div>
            </section>
          ))}
</SponsoredItems>
        </article>
      </div>
    </main>
  );
}
