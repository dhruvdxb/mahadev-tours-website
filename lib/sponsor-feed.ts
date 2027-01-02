import { readSponsors, sponsorOrigin, type Sponsor } from "./sponsors";

export async function getSponsors(): Promise<Sponsor[]> {
  try {
    const response = await fetch(sponsorOrigin + "/api/partners?v=2&sidebar=1&layout=1&calls=1&packageSlots=1&homeSlots=1", {
      cache: "no-store", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return [];
    return readSponsors(await response.json());
  } catch {
    // Sponsorships are optional. Keep all tour and booking content available.
    return [];
  }
}
