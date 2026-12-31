import type { Metadata } from "next";
import type { TourPackage } from "../data/packages";
import { siteUrl as origin } from "./site-url.mjs";

export function packageShareUrl(id: number) {
  // Give new shares a fresh URL where the original logo preview was cached.
  return `${origin}/packages/${id}?share=2&utm_source=whatsapp&utm_medium=social&utm_campaign=tour_share`;
}

// Small JPEG copies of the hero photos are readable without JS or a catalogue request.
const photos = [
  { match: /omkareshw[ae]r/i, file: "omkareshwar", alt: "Omkareshwar on the banks of the Narmada" },
  { match: /pushkar/i, file: "pushkar", alt: "The lakeside ghats of Pushkar at sunset" },
  { match: /bhimashankar/i, file: "bhimashankar", alt: "Waterfall in the Western Ghats" },
];
const defaultPhoto = { file: "somnath", alt: "Somnath Temple at sunset on the Gujarat coast" };

export function shareMetadata(tour?: TourPackage): Metadata {
  const photo = photos.find(p => p.match.test(tour?.title ?? "")) ?? defaultPhoto;
  const images = [{
    url: `${origin}/share/${photo.file}.jpg`,
    width: 1200, height: 630, type: "image/jpeg", alt: photo.alt,
  }];
  // Other pages inherit their own title and description from Next.js.
  const details = tour ? {
    title: `${tour.title} | Mahadev Tour & Travels`,
    description: `${tour.location} · ${tour.duration} · From ₹${tour.price.startingFrom.toLocaleString("en-IN")}`,
  } : {};
  return {
    openGraph: {
      type: "website", siteName: "Mahadev Tour & Travels", ...details, images,
      url: tour ? `${origin}/packages/${tour.id}` : undefined,
    },
    twitter: { card: "summary_large_image", ...details, images },
  };
}
