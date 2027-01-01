import test from "node:test";
import assert from "node:assert/strict";
import { decodePDFRawStream, PDFDocument, PageSizes } from "pdf-lib";
import { buildItineraryPdf, itineraryFilename } from "../lib/itinerary-pdf.ts";

const tour = {
  id: 8, title: "Dwarka, Somnath", location: "Gujarat", duration: "3 Days",
  departureDates: ["Thu, 24 Dec 2026 · 10:10 PM IST", "Thu, 7 Jan 2027 · 10:10 PM IST"],
  pickup: "Surat", vehicle: "Sleeper Bus", image: "/poster.webp",
  price: { startingFrom: 5001, details: "₹5,001 Upper / ₹5,501 Lower" },
  categories: [], inclusions: ["Breakfast", "Dinner"],
  itinerary: [
    { day: "Day 0", title: "Depart from Surat", details: "Overnight bus" },
    { day: "Day 1", title: "Dwarka", details: "Temple visit" },
  ],
};

async function generate(pkg, date = "") {
  return PDFDocument.load(await buildItineraryPdf(pkg, date, { photos: [] }));
}

test("honours the selected departure and omits footer links from every A4 page", async () => {
  const date = tour.departureDates[1];
  const pdf = await generate(tour, date);
  assert.equal(pdf.getPageCount(), 2);
  assert.equal(pdf.getAuthor(), "Mahadev Tour & Travels");
  assert.equal(pdf.getSubject(), "Tour itinerary • " + date);
  assert.equal(itineraryFilename(tour, date), "Mahadev-Dwarka-Thu-7-Jan-2027-Itinerary.pdf");
  for (const page of pdf.getPages()) {
    assert.deepEqual([page.getWidth(), page.getHeight()], PageSizes.A4);
    assert.equal(page.node.Annots()?.size() ?? 0, 0);
  }
});

test("handles a missing itinerary and photos without adding a blank page", async () => {
  const pdf = await generate({ ...tour, departureDates: [], itinerary: undefined, pickup: undefined });
  assert.equal(pdf.getPageCount(), 1);
  assert.equal(pdf.getSubject(), "Tour itinerary");
});

test("keeps each admin fare with its label and prints both amounts equally prominently", async () => {
  const fares = [{ label: "Lower Berth", price: 5501 }, { label: "Upper Berth", price: 5001 }];
  const pdf = await generate({ ...tour, price: { ...tour.price, fares } });
  const stream = pdf.getPage(0).node.Contents().lookup(0);
  const content = Buffer.from(decodePDFRawStream(stream).decode()).toString();
  const lines = Array.from(content.matchAll(/BT\s+[^]*?\/(\S+) ([\d.]+) Tf[^]*?<([A-F\d]+)> Tj/g),
    ([, font, size, value]) => ({ font, size: Number(size), text: Buffer.from(value, "hex").toString() }));
  const amounts = lines.filter(line => line.text.startsWith("INR "));
  assert.deepEqual(amounts.map(a => a.text), ["INR 5,501", "INR 5,001"]);
  assert.equal(amounts[0].size, amounts[1].size);
  amounts.forEach((amount, i) => {
    assert.ok(amount.size >= 18);
    assert.match(amount.font, /Bold/);
    assert.equal(lines[lines.indexOf(amount) - 1].text, fares[i].label.toUpperCase());
  });
});

test("paginates long descriptions and day details, including unbroken text", async () => {
  const pdf = await generate({
    ...tour, description: "Long highlights. ".repeat(480),
    itinerary: [...tour.itinerary, { day: "Day 2", title: "Return", details: "x".repeat(10500) }],
  });
  assert.ok(pdf.getPageCount() >= 6);
  for (const page of pdf.getPages()) assert.equal(page.node.Annots()?.size() ?? 0, 0);
});

import { activitiesForDay } from "../lib/itinerary-pdf.ts";
test("activities respect times, Indian scripts, abbreviations, numbered and bulleted entries",()=>{
 assert.deepEqual(activitiesForDay("1. Leave at 7.30 a.m. from St. Mary Road. Reach Dwarka.\n• Lunch; Temple visit\r\n- Return"),["Leave at 7.30 a.m. from St. Mary Road.","Reach Dwarka.","Lunch","Temple visit","Return"]);
 assert.deepEqual(activitiesForDay("દર્શન\n• ભોજન\n"),["દર્શન","ભોજન"]);
});
