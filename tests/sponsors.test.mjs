import { test } from "node:test";
import assert from "node:assert/strict";
import { sponsorCallHref, adChoices, inlinePlan, edgeAdsFor, inlineAdsFor, placementFor, readSponsors, slots, sponsorOrigin, sponsorsFor } from "../lib/sponsors.ts";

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
    about: ["/about"], contact: ["/contact"], faq: ["/faq"], terms: ["/terms-and-conditions"],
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
  const routes = ["/packages", "/packages/9", "/vehicles", "/gallery", "/reviews", "/blog", "/blog/guide"];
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

test("desktop alternates only middle ads and leaves sidebar campaigns in their own columns", () => {
  for (const path of ["/packages", "/packages/9", "/vehicles", "/gallery", "/reviews", "/blog", "/blog/guide"]) {
    const slot = placementFor(path);
    const ads = parse(...["left", "inline", "right", "inline", "inline"].map((position, i) =>
      ({ ...banner, position, placements: [slot], url: `https://example.org/${i}` })));
    const middle = [ads[1], ads[3], ads[4]];
    for (const count of [0, 1, 2, 3, 8]) {
      assert.deepEqual(inlineAdsFor(ads, slot, path, "wide", count), middle.slice(0, count));
    }
    assert.deepEqual(adChoices(ads, slot, path, true, "left"), [ads[0]]);
    assert.deepEqual(adChoices(ads, slot, path, true, "right"), [ads[2]]);
    assert.deepEqual(inlineAdsFor([ads[0], ads[2]], slot, path, "wide", 5), []);
  }
});

test("home fills the gaps between visible sections, including on phones", () => {
  const home = parse(...Array.from({ length: 7 }, (_, i) =>
    ({ ...banner, url: `https://example.org/${i}` })));
  const feed = [...parse({ ...banner, placements: ["gallery"] }), ...home];
  for (const layout of ["mobile", "compact", "wide"]) {
    for (const [sections, expected] of [[0, 0], [1, 0], [2, 1], [4, 3], [6, 5], [8, 7], [10, 7]]) {
      assert.deepEqual(inlineAdsFor(feed, "home", "/", layout, sections), home.slice(0, expected));
    }
    assert.deepEqual(inlineAdsFor([], "home", "/", layout, 8), []);
    assert.deepEqual(inlineAdsFor(feed, "home", "/packages", layout, 8), []);
  }
});

test("home keeps wide sidebars separate and moves those bookings into section gaps on smaller screens", () => {
  const feed = parse(...["left", "inline", "right", "inline", "inline"].map((position, i) =>
    ({ ...banner, position, placements: ["home", "packages"], url: `https://example.org/${i}` })));
  for (const layout of ["wide", "compact", "mobile"]) {
    const expected = layout === "wide" ? [feed[1], feed[3], feed[4]] : feed;
    assert.deepEqual(inlineAdsFor(feed, "home", "/", layout, 6), expected);
    assert.deepEqual(inlineAdsFor(feed, "home", "/", layout, 3), expected.slice(0, 2));
    assert.deepEqual(inlineAdsFor(feed, "packages", "/packages", layout, 3), expected.slice(0, 3));
  }
  assert.deepEqual(inlineAdsFor([feed[0], feed[2]], "home", "/", "wide", 8), []);
});

test("edited campaigns can lead on one page and appear below the hero on another", () => {
  const placements = ["home","packages","about","contact","terms","faq"];
  const ads = parse({...banner,placements}, {...banner,placements,advertiser:"Edited",rules:{
    packages:{order:1},home:{zone:"top"},about:{zone:"after",after:2},contact:{zone:"bottom"},
    terms:{zone:"right"},faq:{zone:"inline"},
  }});
  assert.equal(ads.length,2);
  for (const layout of ["wide","compact","mobile"]) {
    assert.deepEqual(inlineAdsFor(ads,"packages","/packages",layout,2),[ads[1],ads[0]]);
    assert.deepEqual(inlineAdsFor(ads,"home","/",layout,3),[ads[0]]);
    assert.deepEqual(edgeAdsFor(ads,"home","/","top"),[ads[1]]);
    assert.deepEqual(edgeAdsFor(ads,"contact","/contact","bottom"),[ads[1]]);
    assert.deepEqual(inlinePlan(ads,"about","/about",layout,3).get(2),[ads[1]]);
    assert.deepEqual(inlinePlan(ads,"about","/about",layout,1).get(2),undefined);
  }
  assert.equal(adChoices(ads,"terms","/terms-and-conditions",true,"right")[0].advertiser,"Edited");
  assert.equal(adChoices(ads,"terms","/terms-and-conditions",false).length,2);
  assert.equal(adChoices(ads,"faq","/faq",true).length,2);
  assert.equal(placementFor("/admin"),null);
  assert.equal(placementFor("/visitor-preview"),null);
});
test("numbered gaps are reserved, collisions are ordered and filtering never moves a pin", () => {
  const pin = order => ({...banner, rules:{home:{zone:"after", after:2, order}}});
  const ads = parse(banner,pin(2),banner,pin(1));
  for (const layout of ["wide","compact","mobile"]) {
    const gaps = inlinePlan(ads,"home","/",layout,4);
    assert.deepEqual(gaps.get(1), [ads[0]]);
    assert.deepEqual(gaps.get(2), [ads[3],ads[1]]);
    assert.deepEqual(gaps.get(3), [ads[2]]);
    assert.equal(inlinePlan(ads,"home","/",layout,1).size,0);
  }
});
test("sidebars can be overridden by page, malformed placement data stays hidden", () => {
  const ads = parse({...banner,position:"left",placements:["home","packages"],rules:{home:{zone:"inline"}}});
  assert.equal(adChoices(ads,"home","/",true,"left").length,0);
  assert.equal(adChoices(ads,"home","/",true)[0].position,undefined);
  assert.equal(adChoices(ads,"packages","/packages",true,"left").length,1);
  for (const rules of [{home:{zone:"unknown"}},{packages:{zone:"bottom"}},{home:{order:0}},
    {home:{zone:"after"}},{home:{zone:"after",after:1.1}},{home:{zone:"top",after:1}},null]) {
    assert.deepEqual(parse({...banner,rules}),[]);
  }
});

test("sponsor calls use the advertiser's WhatsApp, override or explicit opt-out", () => {
  const wa = {...banner, url:banner.url + "?text=Enquire"};
  const web = {...banner, url:"https://example.org/offers"};
  const callPhone = "+442079460123";
  const ads = parse(wa, {...wa, callPhone}, {...wa, callPhone:false}, web, {...web, callPhone},
    {...banner,url:"tel:+919876543210"}, {...banner,url:"https://wa.me.example.org/919998653276"});
  assert.deepEqual(ads.map(sponsorCallHref), [
    "tel:+919998653276", "tel:+442079460123", "", "", "tel:+442079460123", "tel:+919876543210", "",
  ]);
  assert.equal(ads[1].url,wa.url);
  assert.equal(ads[4].url,web.url);
  assert.deepEqual(sponsorCallHref(parse({...banner, url:banner.url+"/"})[0]),"tel:+919998653276");
});

test("only normalized international dial numbers are allowed in ads", () => {
  for (const value of ["+123","+01234567890","1234567890","+1234567890123456","+919998653276;ext=123",
    "+919998653276,123", "+919998653276?number=1","+919998653276#1","//12345678","*123#",
    "javascript:alert(1)", "+1-212-555-0199", "+123456789\n"]) {
    assert.deepEqual(parse({...banner,callPhone:value}),[]);
    assert.deepEqual(parse({...banner,url:"tel:"+value}),[]);
  }
  for(const callPhone of [true, 1234567890, {number:"+12345678"},null]) {
    assert.deepEqual(parse({...banner,callPhone}),[]);
  }
  assert.deepEqual(parse({...banner,url:"tel:+919998653276",callPhone:"+14155550123"}),[]);
});

test("campaign calls stay attached when a sidebar moves inline", () => {
  const ads=parse({...banner,position:"right",callPhone:"+14155550123"});
  const wide=adChoices(ads,"home","/",true,"right");
  const mobile=inlineAdsFor(ads,"home","/","mobile",2);
  assert.equal(sponsorCallHref(wide[0]),"tel:+14155550123");
  assert.equal(sponsorCallHref(mobile[0]),"tel:+14155550123");
  assert.equal(mobile[0].url,banner.url);
});

const booking = (advertiser, packageSequence, target) => ({
  ...banner, advertiser, packageSequence, placements:["home","packages"],
  rules:{packages:typeof target === "number" ? {zone:"after",after:target} : {zone:"tour",tourId:target.id}},
});
function namesByPosition(ads,layout,ids) {
  const plan = inlinePlan(ads,"packages","/packages",layout,ids.length,ids);
  assert.ok([...plan.values()].every(group => group.length === 1));
  return ids.map((_,i) => plan.get(i+1)?.[0].advertiser);
}
test("premium placements insert at the chosen package and shift the occupied run on every layout", () => {
  const ads=parse(booking("A",1,1),booking("B",2,2),booking("C",3,3),booking("Premium",4,1));
  for(const layout of ["wide","compact","mobile"]){
    assert.deepEqual(namesByPosition(ads,layout,[21,7,3,40]),["Premium","A","B","C"]);
    assert.deepEqual(namesByPosition(ads,layout,[21,7]),["Premium","A"]);
    assert.deepEqual(namesByPosition(ads,layout,[]),[]);
    assert.deepEqual(namesByPosition(ads.slice(0,3),layout,[21,7,3]),["A","B","C"]);
    const moved=[{...ads[0],packageSequence:5},...ads.slice(1)];
    assert.deepEqual(namesByPosition(moved,layout,[21,7,3,40]),["A","Premium","B","C"]);
    assert.deepEqual(inlineAdsFor(ads,"home","/",layout,5),ads);
  }
});
test("moving a campaign to the middle displaces earlier campaigns without moving past a free slot",()=>{
  const ads=parse(booking("A",1,1),booking("B",2,2),booking("D",3,4),booking("C",4,2));
  assert.deepEqual(namesByPosition(ads,"wide",[10,20,30,40]),["A","C","B","D"]);
  assert.deepEqual(namesByPosition(ads.slice(2),"mobile",[5,4,2,1]),[undefined,"C",undefined,"D"]);
});
test("a named tour follows its ID, stays hidden when absent and comes back after clearing filters",()=>{
  const ads=parse({...banner,advertiser:"Auto",placements:["packages"]},booking("Named",4,{id:17}),booking("Paid",5,2));
  for(const layout of ["wide","compact","mobile"]) {
    assert.deepEqual(namesByPosition(ads,layout,[17,3,9]),["Named","Paid","Auto"]);
    assert.deepEqual(namesByPosition(ads,layout,[9,3,17]),["Auto","Paid","Named"]);
    assert.deepEqual(namesByPosition(ads,layout,[9,17,3]),["Auto","Paid","Named"]);
    assert.deepEqual(namesByPosition(ads,layout,[9,3]),["Auto","Paid"]);
    assert.deepEqual(namesByPosition(ads,layout,[17]),["Named"]);
  }
});
test("numbered placements remain stable across sidebar fallback and preserve call buttons",()=>{
  const ads=parse({...banner,advertiser:"Rail",position:"left",placements:["packages"]},
    {...banner,advertiser:"Auto",placements:["packages"]},booking("New",1,1));
  assert.deepEqual(namesByPosition(ads,"wide",[1,2,3]),["New","Auto",undefined]);
  assert.deepEqual(namesByPosition(ads,"mobile",[1,2,3]),["New","Rail","Auto"]);
  assert.equal(adChoices(ads,"packages","/packages",true,"left")[0].advertiser,"Rail");
  assert.equal(sponsorCallHref(inlinePlan(ads,"packages","/packages","mobile",2).get(1)[0]),"tel:+919998653276");
});
test("reject invalid tour identifiers, mixed targets, misplaced campaigns and malformed priorities",()=>{
  const good=booking("Example",1,{id:8});
  for(const value of [0,-1,1.1,"1",null,true,Number.MAX_SAFE_INTEGER+1]) {
    assert.deepEqual(parse({...good,packageSequence:value}),[]);
    assert.deepEqual(parse(booking("Named",1,{id:value})),[]);
  }
  for(const rule of [{zone:"tour"},{zone:"after",after:1,tourId:3},{zone:"tour",tourId:8,after:2}]){
    assert.deepEqual(parse({...good,rules:{packages:rule}}),[]);
  }
  assert.deepEqual(parse({...banner,rules:{home:{zone:"tour",tourId:1}}}),[]);
});

const homeBooking = (advertiser,homeSequence,target) => ({
  ...banner, advertiser, homeSequence, rules:{home:typeof target==="number"
    ? {zone:"after",after:target} : {zone:"section",sectionId:target}},
});
const homeOrder = (ads,ids,layout) => {
  const plan=inlinePlan(ads,"home","/",layout,ids.length+1,ids);
  assert.ok(!plan.has(ids.length+1),"the help panel is not an automatic gap");
  for(const group of plan.values()) assert.equal(group.length,1);
  return ids.map((_,i)=>plan.get(i+1)?.[0].advertiser);
};
test("the newest homepage booking moves the occupied run down, automatic banners fill only free gaps",()=>{
  const ads=parse(homeBooking("A",1,1),homeBooking("B",2,2),
    homeBooking("C",3,3),homeBooking("Premium",4,1),banner);
  for(const layout of ["wide","compact","mobile"]){
    assert.deepEqual(homeOrder(ads,["packages","reviews","vehicles","gallery","stats"],layout),
      ["Premium","A","B","C","Example"]);
    assert.deepEqual(homeOrder(ads,["packages","services","stats"],layout),["Premium","A","B"]);
    assert.deepEqual(homeOrder(ads.slice(0,3),["packages","services","stats"],layout),["A","B","C"]);
    assert.deepEqual(homeOrder(ads,[],layout),[]);
  }
});
test("a named homepage booking follows its section, waits if hidden and keeps the same contact links",()=>{
  const ads=parse(homeBooking("News",1,"blog"),homeBooking("First",2,1),banner);
  for(const layout of ["wide","compact","mobile"]){
    assert.deepEqual(homeOrder(ads,["packages","reviews","gallery","blog","services","stats"],layout),
      ["First","Example",undefined,"News",undefined,undefined]);
    assert.deepEqual(homeOrder(ads,["packages","blog","services","stats"],layout),
      ["First","News","Example",undefined]);
    assert.deepEqual(homeOrder(ads,["packages","services","stats"],layout),["First","Example",undefined]);
    assert.equal(sponsorCallHref(ads[0]),"tel:+919998653276");
    assert.equal(ads[0].url,banner.url);
  }
});
test("homepage and package booking priorities are independent, with separate edges and sidebars",()=>{
  const dual = (name,h,p) => ({
    ...banner,advertiser:name,placements:["home","packages"],homeSequence:h,packageSequence:p,
    rules:{home:{zone:"after",after:1},packages:{zone:"after",after:1}},
  });
  const ads=parse(dual("A",1,2),dual("B",2,1),{...banner,position:"left"},
    {...banner,rules:{home:{zone:"top"}}},{...banner,rules:{home:{zone:"bottom"}}});
  for(const layout of ["wide","compact","mobile"]){
    assert.deepEqual(homeOrder(ads,["packages","services","stats"],layout),
      ["B","A",layout==="wide"?undefined:"Example"]);
    assert.deepEqual(inlineAdsFor(ads,"packages","/packages",layout,3).map(a=>a.advertiser),["A","B"]);
  }
  assert.deepEqual(edgeAdsFor(ads,"home","/","top"),[ads[3]]);
  assert.deepEqual(edgeAdsFor(ads,"home","/","bottom"),[ads[4]]);
  assert.deepEqual(adChoices(ads,"home","/",true,"left"),[ads[2]]);
});
test("invalid homepage targets and spoofed ranking metadata are rejected",()=>{
  for(const sectionId of ["hidden","",null,5,"__proto__"]) {
    assert.deepEqual(parse({...banner,rules:{home:{zone:"section",sectionId}}}),[]);
  }
  for(const homeSequence of ["1",0,-1,12.5,null]){
    assert.deepEqual(parse(homeBooking("Ad",homeSequence,"reviews")),[]);
  }
  assert.deepEqual(parse({...banner,homeSequence:1}),[]);
  assert.deepEqual(parse({...banner,rules:{home:{zone:"after",after:2,sectionId:"blog"}}}),[]);
  assert.deepEqual(parse({...banner,placements:["packages"],rules:{packages:{zone:"section",sectionId:"blog"}}}),[]);
});
