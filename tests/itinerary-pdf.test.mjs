import test from "node:test";
import assert from "node:assert/strict";
import { PDFDict, PDFDocument, PDFName, PDFString, PageSizes } from "pdf-lib";
import * as contact from "../lib/contact.ts";
import { buildItineraryPdf, itineraryFilename } from "../lib/itinerary-pdf.ts";

const tour = {
  id: 8, title: "Dwarka, Somnath", location: "Gujarat", duration: "3 Days",
  departureDates: ["Thu, 24 Dec 2026 · 22:10 IST", "Thu, 7 Jan 2027 · 22:10 IST"],
  pickup: "Surat", vehicle: "Sleeper Bus", image: "/poster.webp",
  price: { startingFrom: 5001, details: "₹5,001 Upper / ₹5,501 Lower" },
  categories: [], inclusions: ["Breakfast", "Dinner"],
  itinerary: [
    { day: "Day 0", title: "Depart from Surat", details: "Overnight bus" },
    { day: "Day 1", title: "Dwarka", details: "Temple visit" },
  ],
};

async function generate(pkg, date = "") {
  return PDFDocument.load(await buildItineraryPdf(pkg, date, contact, { photos: [] }));
}

test("honours the selected departure and places contact actions on each A4 page", async () => {
  const date = tour.departureDates[1];
  const pdf = await generate(tour, date);
  assert.equal(pdf.getPageCount(), 2);
  assert.equal(pdf.getAuthor(), "Mahadev Tour & Travels");
  assert.equal(pdf.getSubject(), "Tour itinerary • " + date);
  assert.equal(itineraryFilename(tour, date), "Mahadev-Dwarka-Thu-7-Jan-2027-Itinerary.pdf");
  for (const page of pdf.getPages()) {
    assert.deepEqual([page.getWidth(), page.getHeight()], PageSizes.A4);
    const urls = page.node.Annots().asArray().map(ref => pdf.context.lookup(ref, PDFDict)
      .lookup(PDFName.of("A"), PDFDict).lookup(PDFName.of("URI"), PDFString).decodeText());
    assert.deepEqual(urls.slice(0, 2), [contact.primary.href, contact.secondary.href]);
    const url = new URL(urls[2]);
    assert.equal(url.origin + url.pathname, contact.primary.whatsapp);
    assert.ok(url.searchParams.get("text").includes(tour.title + " departing on " + date));
    assert.ok(!url.searchParams.get("text").includes(tour.departureDates[0]));
  }
});

test("handles a missing itinerary and photos without adding a blank page", async () => {
  const pdf = await generate({ ...tour, departureDates: [], itinerary: undefined, pickup: undefined });
  assert.equal(pdf.getPageCount(), 1);
  assert.equal(pdf.getSubject(), "Tour itinerary");
});

test("paginates long descriptions and day details, including unbroken text", async () => {
  const pdf = await generate({
    ...tour, description: "Long highlights. ".repeat(480),
    itinerary: [...tour.itinerary, { day: "Day 2", title: "Return", details: "x".repeat(10500) }],
  });
  assert.ok(pdf.getPageCount() >= 6);
  for (const page of pdf.getPages()) assert.equal(page.node.Annots().size(), 3);
});
