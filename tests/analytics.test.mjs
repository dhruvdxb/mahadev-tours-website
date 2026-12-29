import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { primary, secondary } from "../lib/contact.ts";

const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const code = layout.split('id="mahadev-ga4"')[1].split("`")[1];
function start(hostname) {
  const listeners = {}, scripts = [], window = { location: { hostname } };
  const document = {
    head: { appendChild: s => scripts.push(s.src) },
    createElement: () => ({}),
    addEventListener: (event, fn) => { assert.ok(!listeners[event]); listeners[event] = fn; },
  };
  vm.runInNewContext(vm.runInNewContext("`"+code+"`", { primary, secondary }), { window, document });
  function click(url, download=false, defaultPrevented=false) {
    const anchor = new URL(url);
    anchor.hasAttribute = name => name === "data-itinerary-download" && download;
    listeners.click({ target: { closest: () => anchor }, defaultPrevented });
  }
  return { window, scripts, listeners, click };
}

test("production-only tag, without a second page view or container", () => {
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
