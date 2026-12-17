import { PDFDocument, PDFName, PDFString, PageSizes, StandardFonts, rgb } from "pdf-lib";
import type { PDFPage, PDFFont, PDFImage, RGB } from "pdf-lib";
import type { TourPackage } from "../data/packages";

type Contacts = Pick<typeof import("./contact"), "officeAddress" | "primary" | "secondary">;
type Artwork = { logo?: Uint8Array; photos: Uint8Array[] };

const [width, height] = PageSizes.A4;
const margin = 36;
const full = width - 2 * margin;
const top = 102;
const bottom = height - 102;
const teal = rgb(0.04, 0.38, 0.37);
const deep = rgb(0.02, 0.25, 0.26);
const ink = rgb(0.07, 0.15, 0.22);
const body = rgb(0.19, 0.26, 0.32);
const muted = rgb(0.30, 0.39, 0.43);
const pale = rgb(0.94, 0.97, 0.96);
const rule = rgb(0.82, 0.88, 0.87);
const gold = rgb(1, 0.78, 0.42);
const white = rgb(1, 1, 1);

export function itineraryFilename(pkg: TourPackage, departure: string) {
  const clean = (s: string) => s.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  const title = clean(pkg.title.split(/,| & /)[0]).slice(0, 44) || "Tour-" + pkg.id;
  return ["Mahadev", title, clean(departure.split(" · ")[0]), "Itinerary"].filter(Boolean).join("-") + ".pdf";
}

function normalize(s: string) {
  return s.replace(/₹\s*/g, "INR ").replace(/\r\n?/g, "\n").replace(/[\t\u00a0]/g, " ").trim();
}

// Keep normal PDF text searchable. For other scripts, use the browser's text
// shaping so Gujarati and Hindi vowel signs are placed with their consonants.
function needsShaping(s: string) {
  return /[^\x20-\x7e\u00a0-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/.test(s);
}

function textCanvas(font: PDFFont, size: number) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const style = `${font.name.includes("Bold") ? "bold" : "normal"} ${size * 3}px Arial, sans-serif`;
  ctx.font = style;
  return { canvas, ctx, style };
}

function wrapLines(value: string, maxWidth: number, font: PDFFont, size: number) {
  const lines: string[] = [];
  const text = normalize(value);
  if (!text) return lines;
  const shaped = needsShaping(text.replace(/\n/g, "")) ? textCanvas(font, size) : null;
  const measure = (line: string) => shaped && needsShaping(line)
    ? shaped.ctx.measureText(line).width / 3
    : font.widthOfTextAtSize(line, size);
  for (const paragraph of text.split(/\n+/)) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = line ? line + " " + word : word;
      if (measure(candidate) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      if (measure(word) <= maxWidth) {
        line = word;
        continue;
      }
      const parts = typeof Intl.Segmenter === "function"
        ? Array.from(new Intl.Segmenter().segment(word), part => part.segment) : Array.from(word);
      for (const part of parts) {
        if (line && measure(line + part) > maxWidth) {
          lines.push(line);
          line = "";
        }
        line += part;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

export async function buildItineraryPdf(
  pkg: TourPackage, departure: string, contact: Contacts, artwork: Artwork,
) {
  const pdf = await PDFDocument.create();
  const brand = "Mahadev Tour & Travels";
  pdf.setTitle(pkg.title + " | " + brand);
  pdf.setAuthor(brand);
  pdf.setSubject("Tour itinerary" + (departure ? " • " + departure : ""));
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = artwork.logo && await pdf.embedPng(artwork.logo);
  const photos = await Promise.all(artwork.photos.map(bytes => pdf.embedJpg(bytes)));
  const pending: Promise<void>[] = [];
  let page: PDFPage;
  let y = top;

  function box(x: number, at: number, w: number, h: number, color: RGB) {
    page.drawRectangle({ x, y: height - at - h, width: w, height: h, color });
  }

  function line(value: string, x: number, at: number, size = 11, font = regular, color = body) {
    if (!needsShaping(value)) {
      page.drawText(value, { x, y: height - at - size, size, font, color });
      return;
    }
    const target = page;
    const { canvas, ctx, style } = textCanvas(font, size);
    canvas.width = Math.ceil(ctx.measureText(value).width) + 6;
    canvas.height = Math.ceil(size * 4.8);
    ctx.font = style;
    ctx.fillStyle = `rgb(${color.red * 255},${color.green * 255},${color.blue * 255})`;
    ctx.fillText(value, 3, size * 3.4);
    pending.push(pdf.embedPng(canvas.toDataURL()).then(image => {
      target.drawImage(image, {
        x: x - 1, y: height - at - canvas.height / 3 + size * 0.13,
        width: canvas.width / 3, height: canvas.height / 3,
      });
    }));
  }

  function photo(image: PDFImage, x: number, at: number, w: number, h: number) {
    const fit = image.scaleToFit(w, h);
    page.drawImage(image, {
      x: x + (w - fit.width) / 2, y: height - at - (h + fit.height) / 2, ...fit,
    });
  }

  function link(url: string, x: number, at: number, w: number, h: number) {
    const action = pdf.context.obj({
      Type: "Annot", Subtype: "Link", Border: [0, 0, 0],
      Rect: [x, height - at - h, x + w, height - at],
      A: { Type: "Action", S: PDFName.of("URI"), URI: PDFString.of(url) },
    });
    page.node.addAnnot(pdf.context.register(action));
  }

  function newPage(section: string) {
    page = pdf.addPage(PageSizes.A4);
    y = top;
    box(0, 0, width, 78, teal);
    if (logo) photo(logo, margin, 9, 86, 60);
    const nameX = logo ? 142 : margin;
    if (logo) box(131, 17, 0.7, 44, rgb(0.28, 0.58, 0.55));
    line(brand, nameX, 20, 16, bold, white);
    line("Surat, Gujarat", nameX, 43, 10.5, regular, white);
    line(section, width - margin - bold.widthOfTextAtSize(section, 10), 31, 10, bold, gold);
  }

  function ensure(space: number, section = "TOUR OVERVIEW") {
    if (y + space > bottom && y > top) newPage(section);
  }

  function flow(lines: string[], x: number, size: number, leading: number, font: PDFFont, color: RGB, section?: string) {
    for (const text of lines) {
      ensure(leading, section);
      line(text, x, y, size, font, color);
      y += leading;
    }
  }

  newPage("TOUR OVERVIEW");
  box(margin, y + 4, 22, 3, gold);
  flow(wrapLines(pkg.location.toUpperCase(), full - 32, bold, 10), margin + 31, 10, 14, bold, teal);
  y += 6;
  flow(wrapLines(pkg.title, full, bold, 22), margin, 22, 26, bold, ink);
  y += 18;

  // Keep posters intact, including any printed information along their edges.
  const photoWidth = 316;
  const factsWidth = photos.length ? full - photoWidth - 12 : full;
  const facts = [
    ["DEPARTURE", departure || "Contact us for dates"],
    ["PICKUP", pkg.pickup],
    ["DURATION", pkg.duration],
    ["TRANSPORT", pkg.vehicle],
  ].flatMap(([label, value]) => value && label ? [{ label, rows: wrapLines(value, factsWidth - 28, bold, 11) }] : []);
  const factsHeight = facts.reduce((h, f) => h + 23 + f.rows.length * 14, 16);
  const photoHeight = photos.length ? Math.min(250, Math.max(184, photos[0].height * photoWidth / photos[0].width)) : 0;
  const blockHeight = Math.max(photoHeight, factsHeight);
  ensure((blockHeight > 306 ? photoHeight : blockHeight) + 66);
  if (photos.length) {
    const h = blockHeight > 306 ? photoHeight : blockHeight;
    box(margin, y, photoWidth, h, pale);
    photo(photos[0], margin, y, photoWidth, h);
  }
  if (blockHeight <= 306) {
    const x = width - margin - factsWidth;
    box(x, y, factsWidth, blockHeight, pale);
    let at = y + 13;
    for (const { label, rows } of facts) {
      line(label, x + 14, at, 8.5, bold, teal);
      at += 13;
      for (const row of rows) {
        line(row, x + 14, at, 11, bold, ink);
        at += 14;
      }
      at += 10 + (blockHeight - factsHeight) / facts.length;
    }
    y += blockHeight;
  } else {
    y += photoHeight + 12;
    for (const fact of facts) {
      ensure(30);
      line(fact.label, margin, y, 9, bold, teal);
      y += 14;
      flow(fact.rows, margin, 11, 15, bold, ink);
      y += 6;
    }
  }
  y += 14;
  const price = "INR " + pkg.price.startingFrom.toLocaleString("en-IN");
  const fares = wrapLines(pkg.price.details, full - 180, regular, 10.5);
  const fareHeight = Math.max(56, 24 + fares.length * 14);
  const inline = fareHeight <= 125;
  ensure((inline ? fareHeight : 56) + 15);
  box(margin, y, full, inline ? fareHeight : 56, deep);
  box(margin, y, 4, inline ? fareHeight : 56, gold);
  line("STARTING FROM", margin + 16, y + 9, 8.5, bold, gold);
  line(price, margin + 16, y + 23, 17, bold, white);
  if (inline) {
    fares.forEach((row, i) => line(row, margin + 161, y + (fareHeight - fares.length * 14) / 2 + i * 14, 10.5, regular, white));
    y += fareHeight;
  } else {
    y += 66;
    flow(fares, margin, 10.5, 14, regular, body);
  }
  y += 22;
  function detail(label: string, value?: string, column = full) {
    if (!value?.trim()) return;
    ensure(43);
    line(label, margin, y, 12.5, bold, teal);
    y += 20;
    flow(wrapLines(value, column, regular, 11.5), margin, 11.5, 16.5, regular, body);
    y += 18;
  }
  detail("Tour highlights", pkg.description);
  const extra = photos[1];
  const extraHeight = extra ? Math.min(145, extra.height * 224 / extra.width) : 0;
  const withPhoto = extra && (pkg.inclusions.length || pkg.notes) && y + extraHeight <= bottom;
  const column = withPhoto ? full - 248 : full;
  const photoPage = pdf.getPageCount();
  const photoBottom = y + extraHeight;
  if (withPhoto) photo(extra, width - margin - 224, y, 224, extraHeight);
  detail("Included in your fare", pkg.inclusions.join("  •  "), column);
  detail("Please note", pkg.notes, column);
  if (withPhoto && pdf.getPageCount() === photoPage) y = Math.max(y, photoBottom);
  if (extra && !withPhoto) {
    ensure(extraHeight);
    photo(extra, margin, y, full, extraHeight);
    y += extraHeight;
  }

  const days = pkg.itinerary ?? [];
  if (days.length) {
    newPage("DAILY ITINERARY");
    const dayWidth = 72;
    const x = margin + dayWidth;
    const textWidth = full - dayWidth;
    const blocks = days.map(day => ({
      day: wrapLines(day.day, dayWidth - 12, bold, 10),
      title: wrapLines(day.title, textWidth, bold, 12.5),
      details: wrapLines(day.details, textWidth, regular, 10.5),
    }));
    const section = "DAILY ITINERARY";
    const heading = (departure ? departure + "   /   " : "") + pkg.duration;
    flow(wrapLines(heading, full, bold, 11), margin, 11, 15, bold, teal, section);
    y += 17;
    for (const block of blocks) {
      const labelHeight = Math.max(block.day.length * 13, block.title.length * 16);
      const total = labelHeight + 9 + block.details.length * 14 + 24;
      // Avoid splitting a day when it will fit on the next page.
      ensure(total <= bottom - top ? total : labelHeight + 42, section);
      box(margin, y, full, 0.7, rule);
      box(margin, y - 1, 28, 2.5, gold);
      y += 12;
      // For very long headings, stack the day label so both can flow across pages.
      if (labelHeight > bottom - y) {
        flow(block.day, margin, 10, 13, bold, teal, section);
        flow(block.title, x, 12.5, 16, bold, ink, section);
      } else {
        block.day.forEach((row, i) => line(row, margin, y + i * 13, 10, bold, teal));
        block.title.forEach((row, i) => line(row, x, y + i * 16, 12.5, bold, ink));
        y += labelHeight;
      }
      y += 5;
      flow(block.details, x, 10.5, 14, regular, body, section);
      y += 13;
    }
  } else {
    detail("Itinerary", "Contact Mahadev Tour & Travels for the day-by-day plan.");
  }

  const pages = pdf.getPages();
  const address = wrapLines(contact.officeAddress, full - 68, regular, 9);
  const message = "Hello, I would like to enquire about " + pkg.title + (departure ? " departing on " + departure : "") + ".";
  pages.forEach((sheet, index) => {
    page = sheet;
    const base = height - 86;
    box(margin, base, full, 1, rule);
    line(contact.primary.label, margin, base + 14, 10.5, bold, deep);
    line(contact.secondary.label, margin + 191, base + 14, 10.5, regular, deep);
    link(contact.primary.href, margin, base + 8, 175, 23);
    link(contact.secondary.href, margin + 191, base + 8, 116, 23);
    box(width - margin - 126, base + 7, 126, 25, teal);
    line("Enquire on WhatsApp", width - margin - 114, base + 13, 10, bold, white);
    link(contact.primary.whatsapp + "?text=" + encodeURIComponent(message), width - margin - 126, base + 7, 126, 25);
    address.forEach((row, i) => line(row, margin, base + 41 + i * 12, 9, regular, muted));
    line(`${index + 1} / ${pages.length}`, width - margin - 32, base + 45, 10, bold, teal);
  });

  await Promise.all(pending);
  return pdf.save();
}
