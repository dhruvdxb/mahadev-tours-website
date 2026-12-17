"use client";

import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, FileText, LoaderCircle, Share2, X } from "lucide-react";
import type { TourPackage } from "@/data/packages";
import { primary, secondary, officeAddress } from "@/lib/contact";
import { itineraryArtwork } from "@/lib/itinerary-artwork";

type Pdf = { file: File; url: string; canShare: boolean; incomplete: boolean };

export default function ItineraryPdf({ pkg, departure, onClose }: {
  pkg: TourPackage;
  departure: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [result, setResult] = useState<Pdf | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [shareFailed, setShareFailed] = useState(false);

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      modal.close();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    const controller = new AbortController();
    // A slow or unavailable image should never block access to the itinerary.
    const timeout = setTimeout(() => controller.abort(), 12000);
    async function prepare() {
      const [{ buildItineraryPdf, itineraryFilename }, artwork] = await Promise.all([
        import("@/lib/itinerary-pdf"),
        itineraryArtwork(pkg, controller.signal),
      ]);
      if (cancelled) return;
      const bytes = await buildItineraryPdf(pkg, departure, { primary, secondary, officeAddress }, artwork);
      if (cancelled) return;
      const file = new File([new Uint8Array(bytes)], itineraryFilename(pkg, departure), { type: "application/pdf" });
      url = URL.createObjectURL(file);
      const canShare = typeof navigator.share === "function" && !!navigator.canShare?.({ files: [file] });
      setResult({ file, url, canShare, incomplete: artwork.incomplete });
    }
    prepare().catch(() => {
      if (!cancelled) setResult("error");
    }).finally(() => clearTimeout(timeout));
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
      // Let a newly opened browser tab finish loading its PDF.
      if (url) {
        const previous = url;
        setTimeout(() => URL.revokeObjectURL(previous), 30000);
      }
    };
  }, [pkg, departure, attempt]);

  // Start the native share sheet directly from the click, after the file is ready.
  async function share(file: File) {
    try {
      await navigator.share({ files: [file], title: pkg.title });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setShareFailed(true);
    }
  }

  const action = "flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold";
  return (
    <dialog ref={dialog} aria-labelledby="pdf-heading" onCancel={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-gray-900 shadow-2xl backdrop:bg-black/50 print:hidden">
      <div className="flex items-center justify-between gap-3">
        <h2 id="pdf-heading" className="flex items-center gap-2 text-xl font-bold">
          <FileText className="size-6 text-primary" /> Itinerary PDF
        </h2>
        <button type="button" aria-label="Close" className="rounded-full p-2 hover:bg-gray-100" onClick={onClose}>
          <X className="size-5" />
        </button>
      </div>
      <p className="mt-4 text-base font-semibold">{pkg.title}</p>
      {departure && <p className="mt-1 text-sm font-medium text-primary">{departure}</p>}
      <div className="mt-5 grid gap-3" aria-live="polite">
        {!result ? (
          <p role="status" className="flex items-center gap-2 text-sm text-gray-600">
            <LoaderCircle className="size-5 motion-safe:animate-spin" /> Preparing your itinerary…
          </p>
        ) : result === "error" ? (
          <>
            <p role="alert">We couldn’t prepare the PDF. Please retry or print the tour details.</p>
            <button className={action + " bg-primary text-white"} onClick={() => {
              setResult(null);
              setAttempt(n => n + 1);
            }}>Try again</button>
            <button className={action + " border border-border"} onClick={() => window.print()}>Print tour details</button>
          </>
        ) : (
          <>
            {result.incomplete && <p className="text-sm text-amber-800">Some images couldn’t load. All tour details are included.</p>}
            <a className={action + " bg-primary text-white hover:opacity-90"} download={result.file.name} href={result.url}>
              <Download className="size-4" /> Download PDF
            </a>
            {result.canShare && (
              <button onClick={() => share(result.file)} className={action + " border border-primary text-primary hover:bg-teal-50"}>
                <Share2 className="size-4" /> Share PDF
              </button>
            )}
            <a className={action + " border border-border hover:bg-gray-50"} target="_blank" rel="noopener noreferrer" href={result.url}>
              <ExternalLink className="size-4" /> Open / Print PDF
            </a>
            <p className="text-sm leading-5 text-gray-600">
              {result.canShare && !shareFailed
                ? "Choose Share PDF to send the file through WhatsApp or another app."
                : "To share, download the PDF and attach it in WhatsApp or email."}
            </p>
          </>
        )}
      </div>
    </dialog>
  );
}
