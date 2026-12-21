import Image from "next/image";

export default function BrandLogo({ className }: { className: string }) {
  return (
    <Image
      src="/mahadevlogo.png"
      alt="Mahadev Tour and Travels"
      width={686}
      height={313}
      unoptimized
      className={`block h-auto ${className}`}
    />
  );
}
