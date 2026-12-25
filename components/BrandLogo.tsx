import Image from "next/image";

export default function BrandLogo({ className }: { className: string }) {
  return (
    <Image
      src="/mahadev-tour.webp"
      alt="Mahadev Tour and Travels"
      width={686}
      height={310}
      unoptimized
      className={`block h-auto rounded-lg bg-white p-1 ${className}`}
    />
  );
}
