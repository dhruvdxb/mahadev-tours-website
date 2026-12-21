import type { TourPackage } from "../data/packages";

export type Filters = { destination: string; category: string; duration: string };

// Some published tours use this alternate spelling.
export function destinationName(location: string) {
  return location.trim().replace(/^Rajsthan$/i, "Rajasthan");
}

export function tripLength(duration: string) {
  const days = duration.match(/(\d+)\s*days?\b/i)?.[1];
  return days ? days + (days === "1" ? " day" : " days") : duration.trim();
}

export function tourResults(tours: TourPackage[], filters: Filters) {
  return tours.filter(tour =>
    (!filters.destination || filters.destination === destinationName(tour.location)) &&
    (!filters.category || tour.categories.includes(filters.category)) &&
    (!filters.duration || tripLength(tour.duration) === filters.duration)
  );
}

export function popularTours(tours: TourPackage[], featured: number[]) {
  const priority = [...new Set(featured)];
  return [
    ...priority.flatMap(id => tours.filter(tour => tour.id === id)),
    ...tours.filter(tour => !priority.includes(tour.id)),
  ].slice(0, 3);
}

// Use a destination landscape on the home card when available. Complete
// publisher posters remain on the catalogue and itinerary pages.
export function landscape(title: string) {
  if (/somnath/i.test(title)) return "/banners/somnath.webp";
  if (/omkareshw[ae]r/i.test(title)) return "/banners/omkareshwar.webp";
  if (/pushkar/i.test(title)) return "/banners/pushkar.webp";
  if (/ell?ora/i.test(title)) return "/banners/ellora.webp";
  if (/bhimashankar/i.test(title)) return "/banners/bhimashankar.webp";
  if (/madhavpur/i.test(title)) return "/banners/madhavpur.webp";
}

export function parseSaved(value: string | null): number[] {
  try {
    const ids: unknown = JSON.parse(value || "[]");
    return Array.isArray(ids) ? ids.filter(id => Number.isSafeInteger(id) && id > 0) : [];
  } catch {
    return [];
  }
}
