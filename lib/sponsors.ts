const aboveFooterPages = ["reviews", "vehicles", "gallery"] as const;
export const slots = ["home", "packages", "details", "blog", ...aboveFooterPages, "footer"] as const;
export type Placement = typeof slots[number];
export type Sponsor = {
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
    const { advertiser, alt, url, expiresAt, placements } = row;
    if (typeof advertiser !== "string" || !advertiser.trim() || advertiser.length > 100 ||
        typeof alt !== "string" || !alt.trim() || alt.length > 200 ||
        !Number.isSafeInteger(expiresAt) || expiresAt <= now ||
        !Array.isArray(placements) || !placements.length || placements.some(s => !slots.includes(s)) ||
        typeof url !== "string" || url.length > 2048 || !/^https:\/\//i.test(url) || /[\s\\]/.test(url)) return [];
    let link: URL;
    try { link = new URL(url); } catch { return []; }
    if (link.protocol !== "https:" || link.username || link.password || !link.hostname.includes(".")) return [];
    if (link.hostname === "wa.me" && !/^\/[1-9]\d{6,14}\/?$/.test(link.pathname)) return [];
    const desktop = banner(row.desktop);
    if (!desktop) return [];
    return [{ advertiser, alt, url: link.href, desktop, mobile: banner(row.mobile), placements, expiresAt }];
  });
}

export function placementFor(path: string): Placement | null {
  if (path === "/") return "home";
  if (path === "/packages") return "packages";
  if (path.startsWith("/packages/")) return "details";
  if (path === "/blog" || path.startsWith("/blog/")) return "blog";
  return aboveFooterPages.find(page => path === "/" + page || path === "/" + page + "/") ?? null;
}

export function sponsorsFor(items: Sponsor[], slot: Placement, path: string) {
  if (path === "/admin" || path.startsWith("/admin/")) return [];
  const primary = placementFor(path);
  // These pages share the single banner after the content in SiteFrame.
  // Show page bookings first, then rotate in other site-wide campaigns.
  if (primary && aboveFooterPages.some(page => page === primary)) {
    if (slot !== "footer") return [];
    const targeted = items.filter(item => item.placements.includes(primary));
    const general = items.filter(item => item.placements.includes("footer") && !item.placements.includes(primary));
    return [...targeted, ...general];
  }
  // A sponsor booked in both positions gets the in-content spot on this page.
  return items.filter(item => item.placements.includes(slot) &&
    !(slot === "footer" && primary && item.placements.includes(primary)));
}
