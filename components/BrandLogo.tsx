import Image from "next/image";
import { brandLogoSrc } from "@/lib/brand";

export default function BrandLogo({ className }: { className: string }) {
  return (
    <Image
      src={brandLogoSrc}
      alt="Mahadev Tour and Travels"
      width={686}
      height={310}
      unoptimized
      className={`block h-auto ${className}`}
    />
  );
}
