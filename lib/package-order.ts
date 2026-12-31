import type { TourPackage } from "../data/packages";
import type { Review } from "./showcase";

export type RouteRatings = Record<number, { average: number; count: number } | undefined>;

function normalize(name: string) {
  return name.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}

// Older reviews have a trip name but no package ID. A shortened route must
// list two or more complete stops in order, with no unmatched words.
function followsRoute(name: string, stops: string[]) {
  let remaining = name;
  let matches = 0;
  for (const stop of stops) {
    if (remaining === stop) return matches > 0;
    if (remaining.startsWith(stop + " ")) {
      remaining = remaining.slice(stop.length + 1);
      matches++;
    }
  }
  return false;
}

export function routeRatings(
  packages: Pick<TourPackage, "id" | "title">[],
  reviews: Pick<Review, "tripName" | "rating">[],
): RouteRatings {
  const routes = packages.map(({ id, title }) => ({
    id, title: normalize(title),
    stops: title.split(/[-–—,|/]+/).map(normalize).filter(Boolean),
  }));
  const totals = new Map<number, { sum: number; count: number }>();
  for (const { tripName, rating } of reviews) {
    const name = normalize(tripName);
    if (!name || !Number.isInteger(rating) || rating < 1 || rating > 5) continue;
    const exact = routes.filter(route => route.title === name);
    const matches = exact.length ? exact : routes.filter(route => followsRoute(name, route.stops));
    if (matches.length !== 1) continue;
    const id = matches[0].id;
    const prior = totals.get(id) ?? { sum: 0, count: 0 };
    totals.set(id, { sum: prior.sum + rating, count: prior.count + 1 });
  }
  return Object.fromEntries(Array.from(totals, ([id, { sum, count }]) =>
    [id, { average: sum / count, count }]));
}

export const sortFields = ["Rating", "Departure", "Duration", "Arrival", "Fare"] as const;
type Field = typeof sortFields[number];
export type PackageOrder = { field: Field; descending: boolean };
export const defaultOrder: PackageOrder = { field: "Departure", descending: false };

export function toggleOrder(current: PackageOrder, field: Field): PackageOrder {
  return { field, descending: current.field === field ? !current.descending : field === "Rating" };
}

function durationHours(value: string) {
  const days = value.match(/(\d+)\s*(?:days?|d)\b/i);
  const hours = value.match(/(\d+)\s*(?:hours?|hrs?|h)\b/i);
  const nights = value.match(/(\d+)\s*(?:nights?|n)\b/i);
  if (days || hours) return Number(days?.[1] ?? 0) * 24 + Number(hours?.[1] ?? 0);
  return nights ? (Number(nights[1]) + 1) * 24 : undefined;
}

// filterPackages already returns chronological results. Keep that order
// for ties, and keep unknown ratings or dates last in both directions.
export function orderPackages(packages: TourPackage[], order: PackageOrder, ratings: RouteRatings) {
  const value = (pkg: TourPackage) => {
    const first = pkg.departures?.[0];
    switch (order.field) {
      case "Rating": return ratings[pkg.id]?.average;
      case "Departure": return first && first.date + "T" + first.time;
      case "Duration": return durationHours(pkg.duration);
      case "Arrival": return first?.returnDate;
      case "Fare": return pkg.price.startingFrom;
    }
  };
  return [...packages].sort((a, b) => {
    const left = value(a), right = value(b);
    if (left === right) return 0;
    if (left === undefined) return 1;
    if (right === undefined) return -1;
    return (left < right ? -1 : 1) * (order.descending ? -1 : 1);
  });
}
