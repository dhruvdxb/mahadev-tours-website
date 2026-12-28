import type { Fare, TourPackage } from "../data/packages";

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
  departures: { date: string; time: string; full: boolean }[];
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
  const today = new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 10);
  const packages: TourPackage[] = [];
  for (const row of feed.packages) {
    const departures = row.departures.filter(d => d.date >= today && !d.full);
    if (!departures.length || !row.images.length || !row.fares.length) continue;
    const gallery = row.images.map(imagePath);
    const startingFrom = Math.min(...row.fares.map(f => f.price));
    const details = row.fares.length === 1 ? row.fares[0].label :
      row.fares.map(f => `₹${f.price.toLocaleString("en-IN")} (${f.label})`).join(" / ");
    packages.push({
      id: row.id,
      title: row.title,
      description: row.summary,
      duration: row.duration,
      departureDates: departures.map(d =>
        prettyDate.format(new Date(d.date + "T00:00:00Z")) + (d.time ? " · " + d.time + " IST" : "")),
      vehicle: row.transport,
      inclusions: row.inclusions.split(/[,\n]/).map(s => s.trim()).filter(Boolean),
      price: {
        startingFrom, details,
        fares: row.fares.map(({ label, price }) => ({ label, price })),
        ...(row.oldPrice > startingFrom ? { oldPrice: row.oldPrice } : {}),
      },
      location: row.location,
      categories: row.categories,
      pickup: row.pickup,
      notes: row.notes,
      image: gallery[0],
      gallery,
      itinerary: row.itinerary.map(d => ({ ...d, day: "Day " + d.day })),
    });
  }
  const featured = feed.featured.filter(id => packages.some(p => p.id === id)).slice(0, 3);
  return { packages, featured };
}
