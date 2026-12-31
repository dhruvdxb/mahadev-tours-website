import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { primary, secondary } from "../lib/contact.ts";

import { allowAnalytics } from "../lib/site-url.mjs";

const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const head = layout.split("<head>")[1].split("</head>")[0];
const init = head.split('id="mahadev-ga4"')[1].split("`")[1];
const code = layout.split('id="mahadev-actions"')[1].split("`")[1];
function start(hostname) {
  const listeners = {}, scripts = [], window = { location: { hostname } };
  const document = {
    addEventListener: (event, fn) => { assert.ok(!listeners[event]); listeners[event] = fn; },
  };
  if (allowAnalytics(hostname, "production", "production")) {
    scripts.push(...Array.from(head.matchAll(/<script async src="([^"]+)"/g), m => m[1]));
    window.window = window;
    window.document = document;
    vm.runInNewContext(init, window);
    vm.runInNewContext(vm.runInNewContext("`"+code+"`", { primary, secondary }), window);
  }
  function click(url, download=false, defaultPrevented=false) {
    const anchor = new URL(url);
    anchor.hasAttribute = name => name === "data-itinerary-download" && download;
    listeners.click({ target: { closest: () => anchor }, defaultPrevented });
  }
  return { window, scripts, listeners, click };
}

test("production-only tag, without a second page view or container", () => {
  assert.match(head, /analytics &&/);
  assert.equal(layout.match(/googletagmanager\.com/g)?.length, 1);
  assert.equal(allowAnalytics("www.mahadevtourandtravelssurat.in","production","preview"),false);
  assert.equal(allowAnalytics("mahadevtourandtravelssurat.in","development"),false);
  assert.equal(allowAnalytics(null,"production"),false);
  for (const host of ["localhost", "preview.vercel.app", "mahadevtourandtravelssurat.in.example.org"]) {
    const { scripts, listeners } = start(host);
    assert.deepEqual(scripts, []);
    assert.deepEqual(listeners, {});
  }
  for (const host of ["mahadevtourandtravelssurat.in", "www.mahadevtourandtravelssurat.in"]) {
    const { scripts, window } = start(host);
    assert.deepEqual(scripts, ["https://www.googletagmanager.com/gtag/js?id=G-N44VG2W6XF"]);
    assert.equal(window.dataLayer.length, 2);
    assert.deepEqual(Array.from(window.dataLayer[1]), ["config", "G-N44VG2W6XF"]);
  }
});

test("only count Mahadev actions, with no contact details or URL payload", () => {
  const { window, click, listeners } = start("www.mahadevtourandtravelssurat.in");
  click(primary.whatsapp + "?text=private");
  click(primary.href); click(secondary.href);
  click("https://wa.me/?text=share");
  click("https://wa.me/911111111111");
  click(primary.href, false, true);
  click("tel:+911111111111");
  click("blob:https://example.org/pdf");
  click("blob:https://example.org/pdf", true);
  listeners["mahadev:enquiry-sent"]();
  const events = Array.from(window.dataLayer).slice(2);
  assert.deepEqual(events.map(row=>row[1]), ["whatsapp_click","phone_click","phone_click","itinerary_download","generate_lead"]);
  for (const row of events) assert.equal(JSON.stringify(row[2]), '{"send_to":"G-N44VG2W6XF"}');
  window.gtag = () => {throw Error("blocked")};
  assert.doesNotThrow(() => click(primary.href));
});
