import test from "node:test";
import assert from "node:assert/strict";
import { landscape, parseSaved, popularTours, tourResults, tripLength } from "../lib/home-tours.ts";

const tours = [
  { id: 1, title: "Dwarka & Somnath", duration: "2 Night, 3 Day", location: "Gujarat", categories: ["Religious", "Family"] },
  { id: 8, title: "Saputara", duration: "1 Day", location: "Gujarat", categories: ["Family"] },
  { id: 7, title: "Ujjain & Omkareshwar", duration: "3 Days", location: "Madhya Pradesh", categories: ["Religious"] },
  { id: 11, title: "Pushkar", duration: "3 Nights, 4 Days", location: "Rajsthan", categories: ["Family"] },
];

test("priority follows admin order and fills only from published tours", () => {
  assert.deepEqual(popularTours(tours, [11, 500, 11, 7]).map(t => t.id), [11, 7, 1]);
  assert.deepEqual(popularTours([], [7]), []);
});

test("destination, type and duration combine, with no hidden fallback", () => {
  const filters = { destination: "Gujarat", category: "Family", duration: "3 days" };
  assert.deepEqual(tourResults(tours, filters), [tours[0]]);
  assert.deepEqual(tourResults(tours, { ...filters, destination: "Madhya Pradesh" }), []);
  assert.deepEqual(tourResults(tours, { destination: "Rajasthan", category: "", duration: "" }), [tours[3]]);
  assert.deepEqual(tourResults(tours, { destination: "", category: "", duration: "" }), tours);
  assert.equal(tripLength("1 Day"), "1 day");
  assert.equal(tripLength("Overnight"), "Overnight");
});

test("recognised tours have matching scenery, other tours retain the uploaded poster", () => {
  assert.equal(landscape(tours[2].title), "/banners/omkareshwar.webp");
  assert.equal(landscape("New trip"), undefined);
});

test("malformed stored favourites cannot break the homepage", () => {
  assert.deepEqual(parseSaved(null), []);
  assert.deepEqual(parseSaved("broken"), []);
  assert.deepEqual(parseSaved('[7, null, {}, "4", -1, 0, 2.5, 8]'), [7, 8]);
});
