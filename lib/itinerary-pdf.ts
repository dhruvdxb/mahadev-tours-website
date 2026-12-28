import { PDFDocument, PageSizes, StandardFonts, rgb } from "pdf-lib";
import type { PDFPage, PDFFont, PDFImage, RGB } from "pdf-lib";
import type { TourPackage } from "../data/packages";

type Artwork = { logo?: Uint8Array; photos: Uint8Array[] };

const [width, height] = PageSizes.A4;
const margin = 36;
const full = width - 2 * margin;
const top = 102;
const bottom = height - margin;
const teal = rgb(0.04, 0.38, 0.37);
const deep = rgb(0.02, 0.25, 0.26);
const ink = rgb(0.07, 0.15, 0.22);
const body = rgb(0.19, 0.26, 0.32);
const pale = rgb(0.94, 0.97, 0.96);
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

export function activitiesForDay(text: string) {
  return normalize(text).split(/[\n•●▪]+|;\s+|(?<=[!?।])\s+|(?<!\b(?:Mr|Ms|Mrs|Dr|St|No|Rs|Mt|Nr|a\.m|p\.m|[A-Z]|[0-9]{1,2})\.)(?<=\.)\s+(?=[A-Z])/gu)
    .map(row=>row.trim().replace(/^(?:[-–—*]|\d{1,2}[.)])\s+/,"").trim()).filter(Boolean);
}

export async function buildItineraryPdf(
  pkg: TourPackage, departure: string, artwork: Artwork,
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

  function newPage(section: string) {
    page = pdf.addPage(PageSizes.A4);
    y = top;
    box(0, 0, width, 78, teal);
    if (logo) {
      box(margin, 7, 134, 64, white);
      photo(logo, margin + 6, 11, 122, 56);
    }
    const nameX = logo ? margin + 150 : margin;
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
  const amount = (value: number) => "INR " + value.toLocaleString("en-IN");
  const fares = pkg.price.fares ?? [];
  const cellWidth = (full - 10) / 2;
  const options = fares.map(fare => ({
    label: wrapLines(fare.label.toUpperCase(), cellWidth - 32, bold, 11),
    price: amount(fare.price),
  }));
  // Keep each pair together and give the lower berth the same weight as the upper.
  if (options.length > 1 && options.every(f => f.label.length <= 3)) {
    for (let i = 0; i < options.length; i += 2) {
      const pair = options.slice(i, i + 2);
      const rows = Math.max(1, ...pair.map(f => f.label.length));
      const h = 50 + rows * 14;
      ensure(h);
      pair.forEach((fare, index) => {
        const x = margin + index * (cellWidth + 10);
        box(x, y, pair.length === 1 ? full : cellWidth, h, deep);
        box(x, y, 4, h, gold);
        fare.label.forEach((row, j) => line(row, x + 16, y + 10 + j * 14, 11, bold, gold));
        line(fare.price, x + 16, y + 15 + rows * 14, 20, bold, white);
      });
      y += h + (i + 2 < options.length ? 8 : 0);
    }
  } else {
    const details = wrapLines(pkg.price.details, full - 195, bold, 15);
    const inline = details.length <= 5;
    const h = inline ? Math.max(64, 22 + details.length * 19) : 64;
    ensure(h);
    box(margin, y, full, h, deep);
    box(margin, y, 4, h, gold);
    line("STARTING FROM", margin + 16, y + h / 2 - 22, 10, bold, gold);
    line(amount(pkg.price.startingFrom), margin + 16, y + h / 2 - 4, 18, bold, white);
    if (inline) {
      const at = y + (h - details.length * 19) / 2;
      details.forEach((row, i) => line(row, margin + 178, at + i * 19, 15, bold, white));
    }
    y += h;
    if (!inline) {
      y += 10;
      flow(wrapLines(pkg.price.details, full, bold, 15), margin, 15, 19, bold, body);
    }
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
    const section = "DAILY ITINERARY";
    newPage(section);
    const heading = (departure ? departure + "   /   " : "") + pkg.duration;
    flow(wrapLines(heading, full, bold, 11), margin, 11, 15, bold, teal, section);
    y += 16;
    const leading = 15.5;
    for (const day of days) {
      const label = wrapLines(day.day.toUpperCase(), 68, bold, 10.5);
      const title = wrapLines(day.title, full - 104, bold, 13);
      const activities = activitiesForDay(day.details).map(item => wrapLines(item,full-42,regular,11));
      const h = Math.max(36, 19 + 16*title.length, 19 + 14*label.length);
      const total = h + 24 + activities.reduce((sum,item)=>sum+item.length*leading+5,0);
      // Keep a whole day together if possible, otherwise keep at least the
      // first activity with its title. Never strand the section introduction.
      const first = Math.min(3,activities[0]?.length??0)*leading;
      if (y > top+50) ensure(total<=bottom-top?total:Math.min(h+first+16,100),section);
      function continuation(){
        newPage(section);
        line(day.day+"  /  continued",margin,y,11,bold,teal);
        y+=23;
      }
      if (h+first+12<=bottom-y) {
        box(margin,y,full,h,pale);
        box(margin,y,84,h,deep);
        box(margin,y,3,h,gold);
        label.forEach((row,i)=>line(row,margin+11,y+(h-label.length*14)/2+i*14,10.5,bold,white));
        title.forEach((row,i)=>line(row,margin+95,y+(h-title.length*16)/2+i*16,13,bold,deep));
        y+=h;
      } else {
        flow(label,margin,10.5,14,bold,teal,section);
        flow(title,margin,13,17,bold,deep,section);
      }
      y+=10;
      for(const rows of activities){
        const space=rows.length*leading;
        if(y+Math.min(space,leading*2)>bottom || (space<=bottom-top-23 && y+space>bottom && space<bottom-top-h-10)) continuation();
        rows.forEach((row,i)=>{
          if(y+leading>bottom) continuation();
          if(i===0) line("•",margin+12,y-1,13,bold,teal);
          line(row,margin+28,y,11,regular,body);
          y+=leading;
        });
        y+=5;
      }
      y+=14;
    }
  } else {
    detail("Itinerary", "Contact Mahadev Tour & Travels for the day-by-day plan.");
  }

  await Promise.all(pending);
  return pdf.save();
}
