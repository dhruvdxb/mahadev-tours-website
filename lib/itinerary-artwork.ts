import type { TourPackage } from "../data/packages";

// The website uses a CSS mask and SVG accents in BrandLogo. Paint the same
// 300 x 208 mark on transparency for PDF readers, which don't understand CSS.
function paintLogo(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  ctx.scale(2, 2);
  ctx.drawImage(img, 0, 0, 300, 178, 0, 0, 300, 178);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 300, 178);
  ctx.globalCompositeOperation = "source-over";
  ctx.beginPath();
  ctx.arc(53.5, 64, 14, 0, Math.PI * 2);
  ctx.fillStyle = "#000";
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(48.5, 59.5, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.fillStyle = "#ff1010";
  ctx.fill(new Path2D("M168 38C167 45 162 54 162 60C162 71 174 71 174 60C174 54 169 45 168 38Z"));
  ctx.fillStyle = "#fff";
  ctx.font = "bold 26px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("TOUR & TRAVELS", 158, 201);
}

async function encode(src: string, logo: boolean, signal: AbortSignal) {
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
    canvas.width = logo ? 600 : Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = logo ? 416 : Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (logo) {
      paintLogo(ctx, img);
    } else {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
    const blob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(resolve, logo ? "image/png" : "image/jpeg", 0.88));
    if (blob) return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(objectURL);
  }
}

export async function itineraryArtwork(pkg: TourPackage, signal: AbortSignal) {
  const sources = Array.from(new Set([pkg.image, ...(pkg.gallery ?? [])].filter(Boolean))).slice(0, 2);
  const [logo, ...images] = await Promise.all(
    ["/mahadevlogo.png", ...sources].map((src, i) =>
      encode(src, i === 0, signal).catch(() => undefined)),
  );
  const photos = images.filter(image => image !== undefined);
  return { logo, photos, incomplete: !logo || photos.length !== sources.length };
}
