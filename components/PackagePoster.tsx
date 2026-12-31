import Image from "next/image";
import { Clock, MapPin } from "lucide-react";
import type { TourPackage } from "@/data/packages";

interface PosterProps {
  pkg: TourPackage;
  sizes: string;
  preload?: boolean;
}

export function PackagePoster({ pkg, sizes, preload = false }: PosterProps) {
  // Posters contain text right up to the edges. Keep it inside the rounded card.
  return (
    <span className="package-poster block shrink-0">
      <span className="poster-frame relative block w-full">
        <Image aria-hidden="true" alt="" src={pkg.image} fill sizes={sizes} className="poster-fill"
          unoptimized={pkg.image.startsWith("https://") || pkg.image.startsWith("/api/")} />
        <Image
          src={pkg.image}
          alt={pkg.title}
          unoptimized={pkg.image.startsWith("https://") || pkg.image.startsWith("/api/")}
          fill
          sizes={sizes}
          preload={preload}
          style={{ objectFit: "contain" }}
        />
      </span>
    </span>
  );
}

export function PackageMeta({ pkg, className = "" }: { pkg: TourPackage; className?: string }) {
  return (
    <div className={`mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold ${className}`}>
      <span className="flex items-center gap-1.5 uppercase tracking-wider text-muted-foreground">
        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
        {pkg.location}
      </span>
      <span className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-primary-dark">
        <Clock className="size-3.5 shrink-0" aria-hidden="true" />
        {pkg.duration}
      </span>
    </div>
  );
}
