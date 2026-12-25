import test from "node:test";
import assert from "node:assert/strict";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server.js";
import nextConfig from "../next.config.ts";
import { pageSeo } from "../lib/seo.ts";
import { packageShareUrl } from "../lib/share-metadata.ts";

const official = "https://www.mahadevtourandtravelssurat.in";
const legacy = "mahadev-tours-website.vercel.app";

test("page metadata and shared tour links all use the official domain", () => {
  for (const path of ["/", "/reviews", "/blog/saurashtra", "/packages/7"]) {
    const meta = pageSeo(path, "Tour packages", "Trips from Surat");
    assert.equal(meta.alternates.canonical, official + path);
    assert.equal(meta.openGraph.url, official + path);
    assert.equal(new URL(meta.openGraph.images[0].url).origin, official);
  }
  assert.equal(packageShareUrl(7), official + "/packages/7?share=2");
});

test("only the old public Vercel host redirects, retaining the path and query", async () => {
  const request = (host, path) => unstable_getResponseFromNextConfig({
    url: "https://" + host + path, headers: { host }, nextConfig,
  });
  for (const path of ["/", "/packages/7?share=2&utm_source=whatsapp", "/blog/saurashtra", "/sitemap.xml"]) {
    const response = await request(legacy, path);
    assert.equal(response.status, 308);
    assert.equal(response.headers.get("location"), official + path);
  }
  for (const host of [new URL(official).hostname, "mahadev-tours-website-preview.vercel.app", "localhost"]) {
    const response = await request(host, "/reviews");
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("location"), null);
  }
});
