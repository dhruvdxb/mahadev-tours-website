import type { TourPackage } from "../data/packages";

async function encodePhoto(src: string, signal: AbortSignal) {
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
      canvas.toBlob(resolve, "image/jpeg", 0.88));
    if (blob) return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(objectURL);
  }
}

export async function itineraryArtwork(pkg: TourPackage, signal: AbortSignal) {
  const sources = Array.from(new Set([pkg.image, ...(pkg.gallery ?? [])].filter(Boolean))).slice(0, 2);
  // pdf-lib requires PNG. This lossless copy has the same pixels as the web logo.
  const [logo, ...images] = await Promise.all([
    fetch("/mahadevlogo.png?v=31d5513", { signal })
      .then(async response => response.ok ? new Uint8Array(await response.arrayBuffer()) : undefined)
      .catch(() => undefined),
    ...sources.map(src => encodePhoto(src, signal).catch(() => undefined)),
  ]);
  const photos = images.filter(image => image !== undefined);
  return { logo, photos, incomplete: !logo || photos.length !== sources.length };
}
