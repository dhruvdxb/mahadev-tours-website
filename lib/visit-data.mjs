// Shared by the browser, the write-only relay and the dashboard data source.
export const actions = ["whatsapp_click","phone_click","itinerary_download","generate_lead"];
export const sources = ["Direct","Search","Social","Referral"];
export const dayMs = 86400000;
export const dayAt = ms => new Date(ms + 19800000).toISOString().slice(0,10);
export const shiftDay = (date, days) => new Date(Date.parse(date) + days * dayMs).toISOString().slice(0,10);
export const validId = id => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);
export function pageName(path) {
  if (typeof path !== "string" || path.length > 180) return null;
  const p = path === "/" ? path : path.replace(/\/$/, "");
  if (/^\/blog\/(?:guides\/)?[a-z0-9-]+$/.test(p)) return "/blog";
  return /^\/(?:about|packages(?:\/[1-9]\d{0,9})?|blog|reviews|vehicles|gallery|contact|faq|terms-and-conditions)?$/.test(p) ? p : null;
}
export function validHit(v) {
  return !!v && typeof v === "object" && Object.keys(v).length === 5 &&
    validId(v.browser) && validId(v.session) && sources.includes(v.source) &&
    !!v.page && pageName(v.page) === v.page && (v.kind === "view" || actions.includes(v.kind));
}
export function periods(today) {
  const first=today.slice(0,8)+"01", end=shiftDay(first,-1), yesterday=shiftDay(today,-1);
  return {today:[today,today],yesterday:[yesterday,yesterday],week:[shiftDay(today,-6),today],
    month:[shiftDay(today,-29),today],thisMonth:[first,today],lastMonth:[end.slice(0,8)+"01",end]};
}
export function allowedRange(range, today) {
  return Array.isArray(range) && range.length===2 && range.every(d=>typeof d==="string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && shiftDay(d,0)===d)
    && range[0]<=range[1] && range[1]<=today && range[0]>=shiftDay(today,-89);
}
export function emptyActions() {
  return Object.fromEntries(actions.map(name => [name,0]));
}
