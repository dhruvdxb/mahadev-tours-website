export const slots = ["home", "packages", "details", "blog", "reviews", "vehicles", "gallery", "about", "contact", "faq", "terms"] as const;
export type Placement = typeof slots[number];
export type AdLayout = "mobile" | "compact" | "wide";
export type Side = "left" | "right";
export const homeSections = ["packages", "reviews", "vehicles", "gallery", "blog", "services", "stats"] as const;
export type HomeSection = typeof homeSections[number];
const zones = ["inline","top","bottom","after","tour","section","left","right"] as const;
type Rule = { zone?: typeof zones[number]; after?: number; tourId?: number; sectionId?: HomeSection; order?: number };
type Rules = Partial<Record<Placement, Rule>>;
export type Sponsor = {
  packageSequence?: number;
  homeSequence?: number;
  rules?: Rules;
  position?: Side;
  advertiser: string;
  alt: string;
  url: string;
  callPhone?: string | false;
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

function rank(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 999;
}

function readRules(input: unknown, pages: Placement[]): Rules | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const rules: Rules = {};
  for (const [key, raw] of Object.entries(input)) {
    const page = key as Placement;
    if (!pages.includes(page) || !raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const {zone, order, after, tourId, sectionId} = raw;
    if (zone !== undefined && !zones.includes(zone)) return null;
    if (order !== undefined && !rank(order)) return null;
    if (zone === "after" ? !rank(after) : after !== undefined) return null;
    if (zone === "tour" ? page !== "packages" || !Number.isSafeInteger(tourId) || tourId < 1
      : tourId !== undefined) return null;
    if (zone === "section" ? page !== "home" || !homeSections.includes(sectionId)
      : sectionId !== undefined) return null;
    rules[page] = { ...(sectionId && {sectionId}), ...(tourId && {tourId}), ...(zone && {zone}), ...(order && {order}), ...(after && {after}) };
  }
  return rules;
}

const phone = /^\+[1-9]\d{6,14}$/;
const directCall = /^tel:\+[1-9]\d{6,14}$/;

// Undefined inherits the advertiser's existing public WhatsApp number.
// Explicit false means the advertiser accepts messages only.
export function sponsorCallHref({url, callPhone}: Pick<Sponsor, "url" | "callPhone">) {
  if (directCall.test(url)) return url;
  if (callPhone !== undefined) return callPhone && phone.test(callPhone) ? "tel:" + callPhone : "";
  const number = /^https:\/\/wa\.me\/([1-9]\d{6,14})\/?(?:[?#].*)?$/i.exec(url)?.[1];
  return number ? "tel:+" + number : "";
}

function readDestination(url: unknown) {
  if (typeof url !== "string" || url.length > 2048 || /[\s\\]/.test(url)) return "";
  if (directCall.test(url)) return url;
  if (!/^https:\/\//i.test(url)) return "";
  try {
    const link = new URL(url);
    if (link.protocol !== "https:" || link.username || link.password || !link.hostname.includes(".")) return "";
    if (link.hostname === "wa.me" && !/^\/[1-9]\d{6,14}\/?$/.test(link.pathname)) return "";
    return link.href;
  } catch { return ""; }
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
        !placements.length || placements.some((slot: Placement) => !slots.includes(slot))) return [];
    const destination = readDestination(url);
    if (!destination) return [];
    const callPhone = row.callPhone;
    if (callPhone !== undefined && (destination.startsWith("tel:") ||
      (callPhone !== false && (typeof callPhone !== "string" || !phone.test(callPhone))))) return [];
    const desktop = banner(row.desktop);
    if (!desktop) return [];
    const rules = row.rules === undefined ? {} : readRules(row.rules, placements);
    if (!rules) return [];
    const homeSequence = row.homeSequence;
    if (homeSequence !== undefined && (!Number.isSafeInteger(homeSequence) || homeSequence < 1 ||
        !["after", "section"].includes(rules.home?.zone ?? ""))) return [];
    const seq = row.packageSequence;
    if (seq !== undefined && (!Number.isSafeInteger(seq) || seq < 1 ||
        !["after", "tour"].includes(rules.packages?.zone ?? ""))) return [];
    return [{
      ...(homeSequence !== undefined ? { homeSequence } : {}),
      ...(seq !== undefined ? { packageSequence: seq } : {}),
      ...(Object.keys(rules).length ? { rules } : {}),
      ...(position && position !== "inline" ? { position } : {}),
      ...(callPhone !== undefined ? { callPhone } : {}),
      advertiser, alt, url: destination, desktop, mobile: banner(row.mobile), placements, expiresAt,
    }];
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
  if (page === "/about") return "about";
  if (page === "/contact") return "contact";
  if (page === "/faq") return "faq";
  if (page === "/terms-and-conditions") return "terms";
  return null;
}

export function sponsorsFor(items: Sponsor[], slot: Placement, path: string) {
  if (placementFor(path) !== slot) return [];
  // The feed is in creation order, so equal priorities retain the old order.
  return items.filter(item => item.placements.includes(slot))
    .sort((a,b) => (a.rules?.[slot]?.order ?? 1000) - (b.rules?.[slot]?.order ?? 1000));
}

export function edgeAdsFor(items: Sponsor[], slot: Placement, path: string, edge: "top" | "bottom") {
  return sponsorsFor(items, slot, path).filter(item => item.rules?.[slot]?.zone === edge);
}

// Resolve a campaign independently on each page. On narrow screens sidebars
// join the in-page feed, retaining their mobile creative and priority.
export function adChoices(items: Sponsor[], slot: Placement, path: string, wide: boolean, side?: Side) {
  if (!wide && side) return [];
  return sponsorsFor(items, slot, path).flatMap(item => {
    const zone = item.rules?.[slot]?.zone ?? item.position;
    if (zone === "top" || zone === "bottom") return [];
    const position = zone === "left" || zone === "right" ? zone : undefined;
    if (wide && position !== side) return [];
    return [position === item.position ? item : {...item, position}];
  });
}

// Explicit numbers refer to visible content only, never to other banners.
// Reserve those gaps before distributing automatic campaigns one per free gap.
export function inlinePlan(items: Sponsor[], slot: Placement, path: string, layout: AdLayout, count: number, visibleIds: readonly (number | HomeSection)[] = []) {
  const gaps = new Map<number, Sponsor[]>();
  const automatic: Sponsor[] = [];
  const choices = adChoices(items, slot, path, layout === "wide");
  // Legacy home campaigns with manual "order" retain their grouping until
  // the first explicit booking. All new bookings carry a server sequence.
  const homeBooking = slot === "home" && choices.some(ad =>
    ad.homeSequence !== undefined || ad.rules?.home?.zone === "section");
  if (slot === "packages" || homeBooking) {
    // The last home card is the help panel. The footer has a separate placement.
    const capacity = slot === "home" ? count - 1 : count;
    for (const [position, ad] of pagePositions(slot, choices, capacity, visibleIds)) gaps.set(position, [ad]);
    return gaps;
  }
  for (const ad of choices) {
    const after = ad.rules?.[slot]?.after;
    if (!after) automatic.push(ad);
    else if (after <= count) gaps.set(after, [...(gaps.get(after) ?? []), ad]);
  }
  const capacity = slot === "home" ? count - 1 : count;
  for (let n = 1, i = 0; n <= capacity && i < automatic.length; n++) {
    if (!gaps.has(n)) gaps.set(n, [automatic[i++]]);
  }
  return gaps;
}

export function inlineAdsFor(items: Sponsor[], slot: Placement, path: string, layout: AdLayout, count: number, visibleIds: readonly (number | HomeSection)[] = []) {
  return [...inlinePlan(items, slot, path, layout, count, visibleIds)].sort(([a],[b]) => a-b).flatMap(([,ads]) => ads);
}

// Replay bookings separately for each page. Newly chosen positions displace
// only the occupied run. Removing an inactive ad restores the earlier order.
export function pagePositions<T extends {
  packageSequence?: number; homeSequence?: number;
  rules?: Partial<Record<"home" | "packages", { zone?: string; after?: number; tourId?: number; sectionId?: string }>>;
}>(page: "home" | "packages", ordered: T[], count: number, visibleIds: readonly (string | number)[]) {
  const slots = new Map<number, T>();
  const automatic: T[] = [];
  const selections: { position: number; item: T; sequence: number }[] = [];
  for (const item of ordered) {
    const rule = item.rules?.[page];
    const position = rule?.zone === "tour" ? visibleIds.indexOf(rule.tourId ?? -1) + 1
      : rule?.zone === "section" ? visibleIds.indexOf(rule.sectionId ?? "") + 1
      : rule?.after;
    if (position === undefined) automatic.push(item);
    else if (position > 0 && position <= count) {
      const sequence = page === "home" ? item.homeSequence : item.packageSequence;
      selections.push({ position, item, sequence: sequence ?? 0 });
    }
  }
  selections.sort((a, b) => a.sequence - b.sequence);
  for (const selection of selections) {
    let next: T | undefined = selection.item;
    for (let n = selection.position; next && n <= count; n++) {
      const displaced: T | undefined = slots.get(n);
      slots.set(n, next);
      next = displaced;
    }
  }
  for (let n = 1, i = 0; n <= count && i < automatic.length; n++) {
    if (!slots.has(n)) slots.set(n, automatic[i++]);
  }
  return slots;
}
