import test from "node:test";
import assert from "node:assert/strict";
import { getGallery } from "../lib/gallery.ts";

const id = "ab12ef12-8a12-410b-8bc1-78ee710611af";
const album = { id, title: "Test", location: "Gujarat", description: "", date: "2025-06-01", media: [id + ".webp", id + ".mp4"] };
const endpoint = "https://mahadev-tours-client.floralimage128.chatgpt.site/api/trips";

test("only the public feed is fetched and the home page displays at most three albums", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({albums: Array(4).fill(album)}));
  const { albums } = await getGallery(true);
  assert.equal(albums.length, 3);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, endpoint + "?latest=3");
  assert.equal(options.credentials, "omit");
  assert.equal(options.cache, "no-store");
  assert.equal(options.redirect, "manual");
  assert.deepEqual(albums[0].media, album.media.map(key => endpoint + "/" + key));
  assert.equal((await getGallery()).albums.length, 4);
  assert.equal(fetch.mock.calls[1].arguments[0], endpoint);
});

test("empty and unavailable feeds are distinct, admin fields and unsafe files are rejected", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ albums: [] }));
  assert.deepEqual(await getGallery(), { albums: [] });
  const failed = { albums: [], unavailable: true };
  for (const fields of [{published:false}, {status:"Draft"}, {revision:1}, {media:[]},
    {media:["https://example.org/file.mp4"]}, {media:["../file.webp"]}, {media:[id+".svg"]}]) {
    fetch.mock.mockImplementation(async () => Response.json({albums: [{...album,...fields}]}));
    assert.deepEqual(await getGallery(), failed);
  }
  fetch.mock.mockImplementation(async () => new Response(null, {status:503}));
  assert.deepEqual(await getGallery(), failed);
});
