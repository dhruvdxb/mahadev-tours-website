export const slots = ["home", "packages", "details", "blog", "reviews", "vehicles", "gallery"] as const;
export type Placement = typeof slots[number];
export type AdLayout = "mobile" | "compact" | "wide";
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

// Below the sidebar breakpoint, both side bookings join the in-page feed.
export function adChoices(items: Sponsor[], slot: Placement, path: string, wide: boolean, side?: Side) {
  if (!wide && side) return [];
  return sponsorsFor(items, slot, path).filter(item => !wide || item.position === side);
}

// The homepage keeps the whole tour grid together from tablet width up.
// On phones each homepage section continues after the preceding cards.
export function homeAdsAfterTours(items: Sponsor[], path: string, layout: AdLayout) {
  return layout === "mobile" ? [] : adChoices(items, "home", path, layout === "wide");
}

export function inlineAdsFor(items: Sponsor[], slot: Placement, path: string, layout: AdLayout, count: number, start = 0) {
  if (slot === "home" && layout !== "mobile") return [];
  return adChoices(items, slot, path, layout === "wide").slice(start, start + count);
}
