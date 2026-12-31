export type Quote = { lang: "gu" | "en"; text: string };

const originals: Quote[] = [
  { lang: "gu", text: "સમય પાસે એટલો સમય નથી કે એ ફરી તમને સમય આપે..." },
  { lang: "en", text: "Time has no time to give you time once again..." },
  { lang: "gu", text: "જિંદગીને જાણવા કરતાં માણવાનું રાખો તો વધુ ખુશ રહેશો ..." },
  { lang: "en", text: "If you focus on enjoying life rather than just trying to figure it out, you will be much happier." },
];

// A partial feed must never break the language order or show half a translation.
export function readQuotes(value: unknown): Quote[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 6) return originals;
  const result: Quote[] = [];
  for (const pair of value) {
    if (!pair || typeof pair !== "object" || Object.keys(pair).length !== 2) return originals;
    for (const lang of ["gu", "en"] as const) {
      const text = pair[lang];
      if (typeof text !== "string" || !text.trim() || text.length > 240) return originals;
      result.push({ lang, text: text.trim() });
    }
  }
  return result;
}
