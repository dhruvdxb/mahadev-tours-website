import { validHit } from "../../../lib/visit-data.mjs";

const receiver = "https://mahadev-tours-client.floralimage128.chatgpt.site/api/visits";
const sites = ["https://www.mahadevtourandtravelssurat.in", "https://mahadevtourandtravelssurat.in"];
const done = (status:number) => new Response(null,{status,headers:{"Cache-Control":"no-store"}});

// Accept only small, same-origin production beacons. No cookies, referrer,
// IP address, campaign parameters or user agent are copied into the relay.
export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const h = request.headers;
  if (process.env.VERCEL_ENV !== "production" || !sites.includes(origin) ||
      origin !== h.get("origin") || (h.has("sec-fetch-site") && h.get("sec-fetch-site") !== "same-origin")) return done(403);
  if (h.get("dnt")==="1" || h.get("sec-gpc")==="1" ||
      /bot\b|crawler|spider|lighthouse|headless|preview/i.test(h.get("user-agent")||"")) return done(204);
  if (!request.body || h.get("content-type") !== "application/json" ||
      Number(h.get("content-length"))>512) return done(400);
  let hit;
  try {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let raw = "", remaining = 512;
    while (true) {
      const {done:finished,value} = await reader.read();
      if (finished) break;
      remaining -= value.byteLength;
      if (remaining < 0) { await reader.cancel(); return done(413); }
      raw += decoder.decode(value,{stream:true});
    }
    hit = JSON.parse(raw + decoder.decode());
    if (!validHit(hit)) return done(400);
  } catch { return done(400); }
  try {
    const result = await fetch(receiver,{
      method:"POST", headers:{"Content-Type":"application/json","X-Mahadev-Source":"website-v1"},
      body:JSON.stringify(hit), redirect:"error", signal:AbortSignal.timeout(4500)
    });
    return done(result.status===204 ? 204 : result.status===429 ? 429 : 502);
  } catch { return done(503); }
}
