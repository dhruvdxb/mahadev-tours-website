import { test } from "node:test";
import assert from "node:assert/strict";
import { adChoices, homeAdsAfterTours, inlineAdsFor, placementFor, readSponsors, slots, sponsorOrigin, sponsorsFor } from "../lib/sponsors.ts";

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

test("only page bookings are displayed, including mixed legacy campaigns", () => {
  const routes = {
    home: ["/"], packages: ["/packages", "/packages/"], details: ["/packages/10"],
    blog: ["/blog", "/blog/guide"], reviews: ["/reviews"], vehicles: ["/vehicles"], gallery: ["/gallery"],
  };
  assert.deepEqual(slots, Object.keys(routes));
  assert.deepEqual(parse({ ...banner, placements: ["footer"] }), []);
  for (const [page, paths] of Object.entries(routes)) {
    const ads = parse(
      { ...banner, placements: ["footer"] },
      { ...banner, advertiser: "First", placements: [page] },
      { ...banner, advertiser: "Second", placements: [page, "footer"] },
    );
    assert.equal(ads.length, 2);
    assert.deepEqual(ads[1].placements, [page]);
    for (const path of paths) {
      assert.equal(placementFor(path), page);
      assert.deepEqual(sponsorsFor(ads, page, path), ads);
      assert.deepEqual(sponsorsFor(ads, "footer", path), []);
      assert.deepEqual(sponsorsFor([], page, path), []);
      for (const other of slots.filter(s => s !== page)) {
        assert.deepEqual(sponsorsFor(ads, other, path), []);
        assert.deepEqual(sponsorsFor(ads, page, routes[other][0]), []);
      }
    }
  }
});

test("shared campaigns appear only on selected pages and never on unrelated pages", () => {
  const pages = ["reviews", "vehicles", "gallery"];
  const shared = parse({ ...banner, placements: pages });
  assert.equal(shared.length, 1);
  for (const page of pages) {
    assert.deepEqual(sponsorsFor(shared, page, "/" + page + "/"), shared);
    for (const path of ["/", "/admin", "/admin/ads", "/about", "/gallery-copy", "/faq", "/contact"]) {
      assert.deepEqual(sponsorsFor(shared, page, path), []);
    }
  }
});

test("sidebar ads are page-specific and move inline on smaller screens", () => {
  const ads = parse(banner, {...banner,position:"left"}, {...banner,position:"right"},
    {...banner,position:"left",placements:["details"]});
  for (const [i,side] of [undefined,"left","right"].entries()) {
    assert.deepEqual(adChoices(ads,"home","/",true,side),[ads[i]]);
    assert.deepEqual(adChoices(ads,"home","/",false,side),side ? [] : ads.slice(0,3));
  }
  assert.deepEqual(adChoices(ads,"details","/packages/1",true,"left"),[ads[3]]);
  assert.deepEqual(adChoices(ads,"home","/contact",true,"right"),[]);
});
test("legacy positions stay inline, invalid positions and preview overrides are ignored", () => {
  assert.deepEqual(parse({...banner,position:"inline",sample:true}),parse(banner));
  assert.deepEqual(parse({...banner,position:"footer"}, {...banner,position:2}),[]);
});

test("five bookings keep separate links in the same slot, across slots and on narrow screens", () => {
  for (const positions of [
    ["left", "right", "left", "right", "inline"],
    Array(5).fill("left"), Array(5).fill("right"), Array(5).fill("inline"),
  ]) {
    // Even two campaigns using the same artwork must keep their own destination.
    const ads = parse(...positions.map((position, i) => ({
      ...banner, position, url: `https://example.org/${i}`,
    })));
    for (const wide of [true, false]) {
      const cards = ["left", "right", undefined].flatMap(side => {
        const group = adChoices(ads, "home", "/", wide, side);
        assert.deepEqual(group, ads.filter(ad => (wide ? ad.position : undefined) === side));
        return group;
      });
      assert.equal(cards.length, 5);
      assert.equal(new Set(cards.map(card => card.url)).size, 5);
    }
  }
});

test("phones show one separate booking per visible card, including short or filtered lists", () => {
  const routes = ["/", "/packages", "/packages/9", "/vehicles", "/gallery", "/reviews", "/blog", "/blog/guide"];
  for (const path of routes) {
    const slot = placementFor(path);
    const ads = parse(...["left", "inline", "right", "left", "right"].map((position, i) =>
      ({ ...banner, position, placements: [slot], url: `https://example.org/${i}` })));
    for (const count of [0, 1, 2, 5, 9]) {
      assert.deepEqual(inlineAdsFor(ads, slot, path, "mobile", count), ads.slice(0, count));
      assert.deepEqual(inlineAdsFor([], slot, path, "mobile", count), []);
      assert.deepEqual(inlineAdsFor(ads, slot, "/contact", "mobile", count), []);
    }
  }
});

test("mobile homepage sections share bookings without repeating them after search or View all tours", () => {
  const home = parse(...Array.from({length: 5}, (_, i) => ({ ...banner, url: `https://example.org/${i}` })));
  const feed = [...parse({...banner, placements:["gallery"]}), ...home];
  for (const sections of [[3,1,4,3,3], [0,0,1,1,3], [1,1,0,0,2], [9,1,4,3,3]]) {
    let offset = 0;
    const displayed = sections.flatMap(count => {
      const ads = inlineAdsFor(feed, "home", "/", "mobile", count, offset);
      offset += count;
      return ads;
    });
    assert.deepEqual(displayed, home.slice(0, offset));
  }
});

test("desktop alternates only middle ads and leaves sidebar campaigns in their own columns", () => {
  for (const path of ["/packages", "/packages/9", "/vehicles", "/gallery", "/reviews", "/blog", "/blog/guide"]) {
    const slot = placementFor(path);
    const ads = parse(...["left", "inline", "right", "inline", "inline"].map((position, i) =>
      ({ ...banner, position, placements: [slot], url: `https://example.org/${i}` })));
    const middle = [ads[1], ads[3], ads[4]];
    for (const count of [0, 1, 2, 3, 8]) {
      assert.deepEqual(inlineAdsFor(ads, slot, path, "wide", count), middle.slice(0, count));
      assert.deepEqual(inlineAdsFor(ads, slot, path, "wide", 3, count), middle.slice(count));
    }
    assert.deepEqual(adChoices(ads, slot, path, true, "left"), [ads[0]]);
    assert.deepEqual(adChoices(ads, slot, path, true, "right"), [ads[2]]);
    assert.deepEqual(inlineAdsFor([ads[0], ads[2]], slot, path, "wide", 5), []);
  }
});

test("homepage keeps ads below tours on desktop and tablet, and between cards only on phones", () => {
  const feed = parse(...["left", "inline", "right", "inline", "inline"].map((position, i) =>
    ({ ...banner, position, placements: ["home", "packages"], url: `https://example.org/${i}` })));
  const middle = [feed[1], feed[3], feed[4]];
  for (const layout of ["wide", "compact"]) {
    for (const [count, start] of [[3, 0], [9, 0], [1, 3], [4, 4], [0, 0]]) {
      assert.deepEqual(inlineAdsFor(feed, "home", "/", layout, count, start), []);
    }
    const expected = layout === "wide" ? middle : feed;
    assert.deepEqual(homeAdsAfterTours(feed, "/", layout), expected);
    assert.deepEqual(homeAdsAfterTours(feed, "/packages", layout), []);
    assert.deepEqual(inlineAdsFor(feed, "packages", "/packages", layout, 9), expected);
  }
  assert.deepEqual(homeAdsAfterTours([], "/", "wide"), []);
  assert.deepEqual(homeAdsAfterTours([feed[0], feed[2]], "/", "wide"), []);
  assert.deepEqual(homeAdsAfterTours(feed, "/", "mobile"), []);
  assert.deepEqual(inlineAdsFor(feed, "home", "/", "mobile", 3), feed.slice(0, 3));
});
