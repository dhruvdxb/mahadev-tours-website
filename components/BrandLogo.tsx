import Image from "next/image";

type BrandLogoProps = { className: string; priority?: boolean };

export default function BrandLogo({ className, priority = false }: BrandLogoProps) {
  return (
    <span role="img" aria-label="Mahadev Tour & Travels" className={`block text-white ${className}`}>
      {/* The top 178px of the original 300 × 200 mark contain the emblem and MAHADEV. */}
      <span className="block aspect-[300/178] overflow-hidden">
        <Image
          src="/mahadevlogo.png"
          alt=""
          width={300}
          height={200}
          priority={priority}
          unoptimized
          className="block w-full h-auto"
        />
      </span>
      <svg viewBox="0 0 300 30" className="block w-full" aria-hidden="true">
        <text
          x="158" y="23" textAnchor="middle" textLength="240" lengthAdjust="spacingAndGlyphs"
          fontFamily="Arial, sans-serif" fontSize="26" fontWeight="800"
          fill="currentColor" stroke="#161615" strokeWidth="2.4" paintOrder="stroke"
        >
          TOUR &amp; TRAVELS
        </text>
      </svg>
    </span>
  );
}
