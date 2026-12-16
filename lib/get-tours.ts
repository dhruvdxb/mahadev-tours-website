import "server-only";
import { tourPackages } from "@/data/packages";
import { toCatalogue, type Catalogue } from "./tour-feed";
import { readPublished } from "./public-catalogue";

// Keep the owner sign-in separate from the customer-facing feed.
export function adminOrigin(): string | null {
  const raw = process.env.MAHADEV_ADMIN_URL?.trim();
  if (!raw) return null;
  const origin = new URL(raw);
  if (origin.protocol !== "https:" || !origin.hostname.endsWith(".chatgpt.site") ||
      origin.username || origin.password || origin.port || origin.pathname !== "/" ||
      origin.search || origin.hash) throw new Error("Invalid MAHADEV_ADMIN_URL");
  return origin.origin;
}

export async function getTours(): Promise<Catalogue & { unavailable?: boolean }> {
  // Manual rollback only. Never display old packages during a feed outage.
  if (process.env.MAHADEV_USE_ADMIN === "false") {
    return { packages: tourPackages, featured: [1, 9, 5] };
  }
  let phase = "request";
  try {
    const result = await readPublished("/api/catalog");
    phase = "HTTP " + result.status;
    if (!result.ok) throw new Error();
    phase = "invalid response";
    return toCatalogue(await result.json());
  } catch (error) {
    const reason = error instanceof Error && error.name === "TimeoutError" ? "timeout" : phase;
    console.error("Public tour catalogue unavailable", reason);
    return { packages: [], featured: [], unavailable: true };
  }
}
