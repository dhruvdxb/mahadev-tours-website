import test from "node:test";
import assert from "node:assert/strict";
import { getShowcase } from "../lib/showcase.ts";
import { officeAddress, primary, secondary, whatsapp } from "../lib/contact.ts";

test("Surat office details name Ajay Patel only on the primary line", () => {
  assert.equal(officeAddress, "SHOP NO. 2, MAHADEV TOUR AND TRAVELS, Darshan Society, Opposite Mini Virpur Dham-Jalaram Mandir, Nr. Palanpur Canal Rd, Surat, Gujarat 395009");
  assert.equal(primary.label, "+91 99986 53276 - Ajay Patel");
  assert.equal(secondary.label, "+91 78020 62340");
});

test("WhatsApp uses the primary call number and preserves the second call link", () => {
  assert.equal(primary.href, "tel:+919998653276");
  assert.equal(secondary.href, "tel:+917802062340");
  assert.equal(whatsapp, "https://wa.me/919998653276");
});

test("listings use only the public endpoint, including uploads, with no credentials or cache", async t => {
  const image = "/api/showcase/" + "a".repeat(36) + ".webp";
  const entry = { id: 7, name: "Test", featured: true };
  const vehicle = { ...entry, capacity: "16", badge: "", description: "AC", features: [], recommended: "", image };
  const review = { ...entry, featured: false, tripName: "Tour", rating: 3, text: "Test", image: "" };
  const origin = "https://mahadev-tours-client.floralimage128.chatgpt.site";
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ vehicles: [vehicle], reviews: [review] }));
  const result = await getShowcase();
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, origin + "/api/showcase");
  assert.equal(options.cache, "no-store");
  assert.equal(options.credentials, "omit");
  assert.equal(options.redirect, "error");
  assert.equal(options.headers, undefined);
  assert.deepEqual(result.vehicles, [{ ...vehicle, image: origin + image }]);
  assert.deepEqual(result.reviews, [review]);
});

test("empty sections stay empty, and invalid or unavailable responses cannot restore old entries", async t => {
  t.mock.method(console, "error", () => {});
  const data = { vehicles: [], reviews: [] };
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json(data));
  assert.deepEqual(await getShowcase(), data);
  mock.mock.mockImplementation(async () => new Response(null, {status: 503}));
  assert.deepEqual(await getShowcase(), { ...data, unavailable: true });
  mock.mock.mockImplementation(async () => Response.json({ ...data, reviews: [{ status: "Draft", text: "Private", name: "Test", tripName: "Test", rating: 5, image: "", id: 1, featured: false }] }));
  assert.deepEqual(await getShowcase(), { ...data, unavailable: true });
});
