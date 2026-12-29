export const slots = ["home", "packages", "details", "blog", "reviews", "vehicles", "gallery"] as const;
export type Placement = typeof slots[number];
export type Side = "left" | "right";
export type Sponsor = {
  position?: Side;
  advertiser: string;
  alt: string;
  url: string;
  desktop: string;
  mobile: string;
  placements: Placement[];
  expiresAt: number;
};

export const sponsorOrigin = "https://mahadev-tours-client.floralimage128.chatgpt.site";

function banner(value: unknown) {
  return typeof value === "string" && /^\/api\/partners\/[0-9a-f-]{36}\.webp$/.test(value)
    ? sponsorOrigin + value : "";
}

// Only accept display fields and media from the public partner endpoint.
export function readSponsors(input: unknown, now = Date.now()): Sponsor[] {
  if (!input || typeof input !== "object" || !("sponsors" in input) || !Array.isArray(input.sponsors)) return [];
  return input.sponsors.flatMap(row => {
    if (!row || typeof row !== "object" || "state" in row || "revision" in row) return [];
    const { advertiser, alt, url, expiresAt, position } = row;
    if (position !== undefined && position !== "inline" && position !== "left" && position !== "right") return [];
    if (!Array.isArray(row.placements)) return [];
    // Ignore a retired placement in cached feeds without losing valid page bookings.
    const placements = row.placements.filter((slot: unknown) => slot !== "footer");
    if (typeof advertiser !== "string" || !advertiser.trim() || advertiser.length > 100 ||
        typeof alt !== "string" || !alt.trim() || alt.length > 200 ||
        !Number.isSafeInteger(expiresAt) || expiresAt <= now ||
        !placements.length || placements.some((slot: Placement) => !slots.includes(slot)) ||
        typeof url !== "string" || url.length > 2048 || !/^https:\/\//i.test(url) || /[\s\\]/.test(url)) return [];
    let link: URL;
    try { link = new URL(url); } catch { return []; }
    if (link.protocol !== "https:" || link.username || link.password || !link.hostname.includes(".")) return [];
    if (link.hostname === "wa.me" && !/^\/[1-9]\d{6,14}\/?$/.test(link.pathname)) return [];
    const desktop = banner(row.desktop);
    if (!desktop) return [];
    return [{ ...(position && position !== "inline" ? { position } : {}), advertiser, alt, url: link.href, desktop, mobile: banner(row.mobile), placements, expiresAt }];
  });
}

export function placementFor(path: string): Placement | null {
  const page = path.replace(/\/$/, "");
  if (page === "") return "home";
  if (page === "/packages") return "packages";
  if (page.startsWith("/packages/")) return "details";
  if (page === "/blog" || page.startsWith("/blog/")) return "blog";
  if (page === "/reviews") return "reviews";
  if (page === "/vehicles") return "vehicles";
  if (page === "/gallery") return "gallery";
  return null;
}

export function sponsorsFor(items: Sponsor[], slot: Placement, path: string) {
  if (placementFor(path) !== slot) return [];
  return items.filter(item => item.placements.includes(slot));
}

// Narrow pages render every campaign once in the in-page grid, with no sidebars.
export function adChoices(items: Sponsor[], slot: Placement, path: string, wide: boolean, side?: Side) {
  if (!wide && side) return [];
  return sponsorsFor(items, slot, path).filter(item => !wide || item.position === side);
}

// A full-width banner needs a complete row before it and at least one tour after it.
export function homeTourAds<T>(ads: T[], expandedTours: number, twoColumns: boolean) {
  const interval = twoColumns ? 4 : 3;
  const between = new Map<number, T>();
  for (const ad of ads) {
    const after = (between.size + 1) * interval;
    if (after >= expandedTours) break;
    between.set(after, ad);
  }
  return { between, remaining: ads.slice(between.size) };
}
