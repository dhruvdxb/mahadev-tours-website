import "server-only";
import { tourPackages } from "@/data/packages";
import { toCatalogue, type Catalogue } from "./tour-feed";

// Restrict the service credential to the private Sites origin configured by the owner.
export function adminOrigin(): string | null {
  const raw = process.env.MAHADEV_ADMIN_URL?.trim();
  if (!raw) return null;
  const origin = new URL(raw);
  if (origin.protocol !== "https:" || !origin.hostname.endsWith(".chatgpt.site") ||
      origin.username || origin.password || origin.port || origin.pathname !== "/" ||
      origin.search || origin.hash) throw new Error("Invalid MAHADEV_ADMIN_URL");
  return origin.origin;
}

export async function readAdmin(path: "/api/catalog" | `/api/media/${string}`) {
  const token = process.env.MAHADEV_CATALOG_TOKEN?.trim();
  const origin = adminOrigin();
  if (!origin || !token) throw new Error("Missing tour catalogue configuration");
  return fetch(origin + path, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: { "OAI-Sites-Authorization": "Bearer " + token },
  });
}

export async function getTours(): Promise<Catalogue> {
  // Preserve existing listings until the first confirmed schedule is ready for rollout.
  if (process.env.MAHADEV_USE_ADMIN !== "true") {
    return { packages: tourPackages, featured: [1, 9, 5] };
  }
  try {
    const result = await readAdmin("/api/catalog");
    if (!result.ok) throw new Error("Tour catalogue unavailable");
    return toCatalogue(await result.json());
  } catch {
    // Never reintroduce expired or unpublished offers during an outage.
    console.error("Tour catalogue unavailable. Check the private feed and server settings.");
    return { packages: [], featured: [] };
  }
}
