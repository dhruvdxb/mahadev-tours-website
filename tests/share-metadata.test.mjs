import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { packageShareUrl, shareMetadata } from "../lib/share-metadata.ts";

const tour = {
  id: 7,
  title: "Ujjain & Omkareshwar & Mamleshwar & Baglamukhi",
  location: "Madhya Pradesh", duration: "2 nights, 3 days", price: { startingFrom: 5001 },
};

test("package shares use current tour details and the same public host as the button", () => {
  const link = new URL(packageShareUrl(7));
  const { openGraph, twitter } = shareMetadata(tour);
  assert.equal(link.pathname, "/packages/7");
  assert.equal(openGraph.url, link.origin + link.pathname);
  assert.equal(openGraph.images[0].url, link.origin + "/share/omkareshwar.jpg");
  assert.ok(openGraph.title.includes(tour.title));
  assert.equal(openGraph.description, "Madhya Pradesh · 2 nights, 3 days · From ₹5,001");
  assert.equal(twitter.card, "summary_large_image");
  assert.deepEqual(twitter.images, openGraph.images);
});

test("preview images are local JPEGs, with the coastal photo as the site fallback", () => {
  for (const [title, name] of [
    [undefined, "somnath"], ["New tour", "somnath"], ["Omkareshwer", "omkareshwar"],
    ["Shirdi & Bhimashankar", "bhimashankar"], ["Jaipur, PUSHKAR", "pushkar"],
  ]) {
    const { openGraph } = shareMetadata(title ? { ...tour, title } : undefined);
    const [image] = openGraph.images;
    const { pathname } = new URL(image.url);
    assert.equal(pathname, "/share/" + name + ".jpg");
    assert.ok(image.alt);
    const bytes = readFileSync(new URL("../public" + pathname, import.meta.url));
    assert.equal(bytes.readUInt16BE(0), 0xffd8);
  }
});
