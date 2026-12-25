import { test } from "node:test";
import assert from "node:assert/strict";
import { placementFor, readSponsors, sponsorOrigin, sponsorsFor } from "../lib/sponsors.ts";

const now = Date.parse("2026-12-25T00:00:00+05:30");
const banner = {
  advertiser: "Example", alt: "Winter trip", url: "https://wa.me/919998653276",
  desktop: "/api/partners/468cb5c0-4c5b-4def-beef-d73cc31b0efe.webp",
  mobile: "/api/partners/ba3f108b-afea-48da-934e-effa14cb95b5.webp",
  placements: ["home"], expiresAt: Date.parse("2027-01-25T00:00:00+05:30"),
};
const parse = (...sponsors) => readSponsors({ sponsors }, now);

test("active campaigns use original artwork, mobile artwork and the configured link", () => {
  const [ad] = parse({ ...banner, name: "Internal", updatedAt: now });
  assert.deepEqual(ad, { ...banner, desktop: sponsorOrigin + banner.desktop, mobile: sponsorOrigin + banner.mobile });
  assert.equal(parse({ ...banner, mobile: "https://example.org/image" })[0].mobile, "");
  assert.deepEqual(sponsorsFor([ad], "home", "/"), [ad]);
  assert.deepEqual(sponsorsFor([ad], "packages", "/packages"), []);
});
test("expiry is exclusive, including the complete last day in India", () => {
  const data = { sponsors: [banner] };
  assert.equal(readSponsors(data, banner.expiresAt - 1).length, 1);
  assert.deepEqual(readSponsors(data, banner.expiresAt), []);
});
test("malformed fields, admin data and unsafe links do not reach the page", () => {
  for (const value of [null, {}, [], { sponsors: "wrong" }]) assert.deepEqual(readSponsors(value), []);
  for (const change of [
    { state: "paused" }, { revision: 1 }, { url: "javascript:alert(1)" }, { url: "http://example.com" },
    { url: "https://wa.me/foo" }, { url: "https://bad@example.org" }, { desktop: "/api/media/private.webp" },
    { placements: ["admin"] }, { expiresAt: now }, { expiresAt: null }, { alt: "" },
  ]) assert.deepEqual(parse({ ...banner, ...change }, banner), parse(banner));
});
test("rotate all eligible advertisers and suppress repeat footer placements", () => {
  const ads = parse({ ...banner, placements: ["packages", "home", "details", "blog", "footer"] },
    { ...banner, advertiser: "Second", url: "https://example.org/", placements: ["home", "footer"] });
  assert.equal(sponsorsFor(ads, "home", "/").length, 2);
  assert.deepEqual(sponsorsFor(ads, "footer", "/"), []);
  for (const path of ["/packages", "/packages/10", "/blog", "/blog/guide"]) {
    assert.deepEqual(sponsorsFor(ads, "footer", path), [ads[1]]);
  }
  assert.deepEqual(sponsorsFor(ads, "footer", "/reviews"), ads);
  assert.deepEqual(sponsorsFor(ads, "footer", "/admin"), []);
});

test("page campaigns share one rotation with footer campaigns only on selected pages", () => {
  const pages = ["reviews", "vehicles", "gallery"];
  for (const page of pages) {
    const path = "/" + page;
    const ads = parse(
      { ...banner, advertiser: "General", placements: ["footer"] },
      { ...banner, advertiser: "Selected", placements: [page] },
      { ...banner, advertiser: "Both", placements: [page, "footer"] },
    );
    const [general, selected, both] = ads;
    assert.equal(ads.length, 3);
    assert.equal(placementFor(path), page);
    assert.deepEqual(sponsorsFor(ads, "footer", path), [selected, both, general]);
    assert.deepEqual(sponsorsFor([selected], "footer", path + "/"), [selected]);
    assert.deepEqual(sponsorsFor([], "footer", path), []);
    for (const other of pages.filter(p => p !== page)) {
      assert.deepEqual(sponsorsFor(ads, "footer", "/" + other), [general, both]);
    }
    for (const other of ["/", "/packages", "/about", "/blog/post", "/admin", path + "-copy"]) {
      assert.deepEqual(sponsorsFor([selected], "footer", other), []);
    }
  }
  const shared = parse({ ...banner, placements: pages });
  for (const page of pages) assert.deepEqual(sponsorsFor(shared, "footer", "/" + page), shared);
});
