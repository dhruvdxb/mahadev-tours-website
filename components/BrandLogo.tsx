export default function BrandLogo({ className }: { className: string }) {
  return (
    <span role="img" aria-label="Mahadev Tour & Travels" className={`block ${className}`}>
      <span className="brand-emblem" aria-hidden="true" />
      <svg viewBox="0 0 300 30" className="block w-full" aria-hidden="true">
        <text
          x="158" y="23" textAnchor="middle" textLength="240" lengthAdjust="spacingAndGlyphs"
          fontFamily="Arial, sans-serif" fontSize="26" fontWeight="800"
          fill="currentColor" stroke="currentColor" strokeWidth="2.4" paintOrder="stroke"
        >
          TOUR &amp; TRAVELS
        </text>
      </svg>
    </span>
  );
}
