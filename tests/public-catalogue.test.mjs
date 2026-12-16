import test from "node:test";
import assert from "node:assert/strict";
import { readPublished } from "../lib/public-catalogue.ts";

test("package and image requests use only the read-only feed, even with a legacy token set", async t => {
  const previous = process.env.MAHADEV_CATALOG_TOKEN;
  process.env.MAHADEV_CATALOG_TOKEN = "obsolete-test-value";
  t.after(() => {
    if (previous === undefined) delete process.env.MAHADEV_CATALOG_TOKEN;
    else process.env.MAHADEV_CATALOG_TOKEN = previous;
  });
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response("ok"));
  for (const path of ["/api/catalog", "/api/media/00000000-0000-4000-8000-000000000000.webp"]) {
    await readPublished(path);
    const [url, options] = fetch.mock.calls.at(-1).arguments;
    assert.equal(url, "https://mahadev-tours-catalogue.floralimage128.chatgpt.site" + path);
    assert.equal(options.credentials, "omit");
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    assert.equal(options.headers, undefined);
  }
});
