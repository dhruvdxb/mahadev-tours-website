import type { Departure, Fare, TourPackage } from "../data/packages";

export type Catalogue = {
  packages: TourPackage[];
  featured: number[];
};

type FeedTour = {
  id: number;
  title: string;
  summary: string;
  duration: string;
  location: string;
  categories: string[];
  transport: string;
  pickup: string;
  notes: string;
  inclusions: string;
  images: string[];
  oldPrice: number;
  departures: { date: string; time: string; full: boolean; returnDate?: string }[];
  season?: Departure["season"];
  tripType?: TourPackage["tripType"];
  fares: Fare[];
  itinerary: { day: number; title: string; details: string }[];
};

export const photoId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.webp$/;
const prettyDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", weekday: "short", year: "numeric", month: "short", day: "numeric",
});

function imagePath(path: string): string {
  if (/^\/Images\/[a-zA-Z0-9 ,&-]+\.png$/.test(path)) return path;
  const key = path.slice("/api/media/".length);
  if (path.startsWith("/api/media/") && photoId.test(key)) return "/api/tour-images/" + key;
  if (path.startsWith("https://")) return path;
  throw new Error("Unsupported tour photo");
}

// The admin filters at source. Recheck bookability at the website boundary, too.
export function toCatalogue(feed: { packages: FeedTour[]; featured: number[] }, now = new Date()): Catalogue {
  const clock = indiaClock(now);
  const packages: TourPackage[] = [];
  for (const row of feed.packages) {
    const departures = row.departures.filter(d => !d.full && openAt(d, clock))
      .sort((a,b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
      .map(d => schedule(row, d));
    if (!departures.length || !row.images.length || !row.fares.length) continue;
    const gallery = row.images.map(imagePath);
    const startingFrom = Math.min(...row.fares.map(f => f.price));
    const details = row.fares.length === 1 ? row.fares[0].label :
      row.fares.map(f => `₹${f.price.toLocaleString("en-IN")} (${f.label})`).join(" / ");
    packages.push({
      id: row.id,
      title: row.title,
      description: displayTimes(row.summary),
      duration: row.duration,
      departures, tripType: row.tripType,
      departureDates: departures.map(d => d.label),
      vehicle: row.transport,
      inclusions: displayTimes(row.inclusions).split(/[,\n]/).map(s => s.trim()).filter(Boolean),
      price: {
        startingFrom, details,
        fares: row.fares.map(({ label, price }) => ({ label, price })),
        ...(row.oldPrice > startingFrom ? { oldPrice: row.oldPrice } : {}),
      },
      location: row.location,
      categories: row.categories,
      pickup: displayTimes(row.pickup),
      notes: displayTimes(row.notes),
      image: gallery[0],
      gallery,
      itinerary: row.itinerary.map(d => ({ ...d, day: "Day " + d.day, title: displayTimes(d.title), details: displayTimes(d.details) })),
    });
  }
  const featured = feed.featured.filter(id => packages.some(p => p.id === id)).slice(0, 3);
  return { packages: packages.sort(byDeparture), featured };
}

export function indiaClock(now = new Date()) {
  return new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 16);
}

function openAt(d: Pick<Departure, "date" | "time">, clock: string) {
  // A departure with no time remains bookable through the end of the Indian calendar day.
  return d.date + "T" + (d.time || "23:59") >= clock;
}

function schedule(row: FeedTour, d: FeedTour["departures"][number]): Departure {
  const month = Number(d.date.slice(5, 7));
  const season = row.season ?? (month >= 11 || month <= 2 ? "Winter" : month <= 6 ? "Summer" : undefined);
  let returnDate = d.returnDate;
  if (!returnDate) {
    // An overnight bus can leave on Day 0. Include the trip home in that case.
    const days = row.itinerary.map(entry => entry.day);
    const span = days.length > 1 && Math.min(...days) <= 1
      ? Math.max(...days) - Math.min(...days)
      : Number(row.duration.match(/(\d+)\s*days?\b/i)?.[1]) - 1;
    if (Number.isInteger(span) && span >= 0 && span <= 366) {
      const end = new Date(d.date + "T00:00:00Z");
      end.setUTCDate(end.getUTCDate() + span);
      returnDate = end.toISOString().slice(0, 10);
    }
  }
  const label = prettyDate.format(new Date(d.date + "T00:00:00Z")) + (d.time ? " · " + formatTime(d.time) + " IST" : "");
  return { date: d.date, time: d.time, season, label, returnDate, estimated: !d.returnDate && !!returnDate };
}

function byDeparture(a: TourPackage, b: TourPackage) {
  const first = (p: TourPackage) => {
    const d = p.departures?.[0];
    return d ? d.date + "T" + d.time : "~";
  };
  return first(a).localeCompare(first(b)) || a.id - b.id;
}

export const emptyFilters = { search: "", category: "All", from: "", to: "", season: "", group: false };
export function filterPackages(list: TourPackage[], filters: typeof emptyFilters, clock: string) {
  const { search, category, from, to, season, group } = filters;
  if (from && to && from > to) return [];
  const query = search.trim().toLowerCase();
  return list.flatMap(pkg => {
    if (query && ![pkg.title, pkg.location].some(s => s.toLowerCase().includes(query))) return [];
    if (category !== "All" && !pkg.categories.includes(category)) return [];
    if (group && pkg.tripType !== "Group") return [];
    // Keep the manual rollback catalogue separate. Its free-text dates lack a year.
    if (!pkg.departures) return from || to || season ? [] : [pkg];
    const departures = pkg.departures.filter(d => openAt(d, clock) &&
      (!from || d.date >= from) && (!to || d.date <= to) && (!season || d.season === season));
    return departures.length ? [{...pkg, departures, departureDates: departures.map(d => d.label)}] : [];
  }).sort(byDeparture);
}

// Stored times and booking keys stay HH:mm in Indian local time.
export function formatTime(value: string) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return value;
  const hour = Number(value.slice(0, 2));
  return (hour % 12 || 12) + value.slice(2) + (hour < 12 ? " AM" : " PM");
}

// Only format standalone clock times in itinerary copy, never a URL, ISO timestamp or existing AM/PM.
export function displayTimes(text = "") {
  return text.replace(/(^|[\s(,;–—-])((?:[01]?\d|2[0-3]):[0-5]\d)(?![\w:/]|\s*[ap]\.?\s*m\b)/gi,
    (_, before, time) => before + formatTime(time.padStart(5, "0")));
}
