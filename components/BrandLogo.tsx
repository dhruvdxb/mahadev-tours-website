export default function BrandLogo({ className }: { className: string }) {
  return (
    <span role="img" aria-label="Mahadev Tour & Travels" className={`relative block ${className}`}>
      <span className="brand-emblem absolute inset-x-0 top-0" aria-hidden="true" />
      {/* Align the accents to the 300 × 178 emblem, with 30 units below for the name. */}
      <svg viewBox="0 0 300 208" className="relative block w-full" aria-hidden="true">
        <circle cx="53.5" cy="64" r="14" fill="#000" stroke="#fff" strokeWidth="1.5" />
        <circle cx="48.5" cy="59.5" r="3.5" fill="#fff" />
        <path d="M168 38C167 45 162 54 162 60C162 71 174 71 174 60C174 54 169 45 168 38Z" fill="#ff1010" />
        <text
          x="158" y="201" textAnchor="middle" textLength="240" lengthAdjust="spacingAndGlyphs"
          fontFamily="Arial, sans-serif" fontSize="26" fontWeight="800"
          fill="currentColor" stroke="currentColor" strokeWidth="2.4" paintOrder="stroke"
        >
          TOUR &amp; TRAVELS
        </text>
      </svg>
    </span>
  );
}
