import type { Metadata } from "next";
import { siteUrl } from "./site-url.mjs";

export { siteUrl };
export const brand = "Mahadev Tour & Travels";

export function pageSeo(path: string, title: string, description: string): Metadata {
  const url = siteUrl + path;
  const full = path === "/" ? `${brand} Surat | ${title}` : `${title} | ${brand}`;
  const images = [{ url: siteUrl + "/share/somnath.jpg", width: 1200, height: 630 }];
  return {
    title: full, description,
    alternates: { canonical: url },
    openGraph: { title: full, description, url, siteName: brand, type: "website", images },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}
