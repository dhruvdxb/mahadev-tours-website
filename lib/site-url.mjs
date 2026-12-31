// Keep production and branch previews on the same canonical domain, even
// when an older deployment still has a vercel.app URL in its environment.
export const officialSiteUrl = "https://www.mahadevtourandtravelssurat.in";
const localOverride = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_SITE_URL?.trim();
export const siteUrl = localOverride ? new URL(localOverride).origin : officialSiteUrl;

// Keep local builds, deployment previews and look-alike domains out of GA4.
export function allowAnalytics(host, mode, deployment) {
  return mode === "production" && (!deployment || deployment === "production") &&
    ["www.mahadevtourandtravelssurat.in", "mahadevtourandtravelssurat.in"].includes(host?.toLowerCase());
}
