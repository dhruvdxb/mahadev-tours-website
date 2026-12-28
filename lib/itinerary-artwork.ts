import type { TourPackage } from "../data/packages";
import { brandLogoSrc } from "./brand";

async function encodeImage(src: string, signal: AbortSignal, format: "image/jpeg" | "image/png") {
  const url = new URL(src, window.location.href);
  if (url.origin !== location.origin && url.protocol !== "https:") return;
  const response = await fetch(url, { signal, referrerPolicy: "no-referrer" });
  if (!response.ok) return;
  const img = new Image();
  const objectURL = URL.createObjectURL(await response.blob());
  try {
    img.src = objectURL;
    await img.decode();
    if (signal.aborted) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(resolve, format, 0.88));
    if (blob) return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(objectURL);
  }
}

export async function itineraryArtwork(pkg: TourPackage, signal: AbortSignal) {
  const sources = Array.from(new Set([pkg.image, ...(pkg.gallery ?? [])].filter(Boolean))).slice(0, 2);
  // Convert the current website logo to PNG because pdf-lib cannot embed WebP.
  const [logo, ...images] = await Promise.all([
    encodeImage(brandLogoSrc, signal, "image/png").catch(() => undefined),
    ...sources.map(src => encodeImage(src, signal, "image/jpeg").catch(() => undefined)),
  ]);
  const photos = images.filter(image => image !== undefined);
  return { logo, photos, incomplete: !logo || photos.length !== sources.length };
}
