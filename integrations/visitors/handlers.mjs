import {ingest,readReport} from "./store.mjs";
import {allowedRange,dayAt,periods} from "../../lib/visit-data.mjs";

const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","Vary":"Cookie"}});
const empty=status=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});

// Public ingestion is isolated from the private read path. The relay header is
// a cross-site form guard, not proof that an event came from a human.
export async function writeVisit(request,db) {
  const h=request.headers;
  if(h.get("x-mahadev-source")!=="website-v1" || h.get("content-type")!=="application/json" ||
     h.has("origin") || h.has("cookie") || Number(h.get("content-length"))>512 || !request.body) return empty(400);
  let hit;
  try {
    const reader=request.body.getReader(), decoder=new TextDecoder();
    let raw="", bytes=0;
    while(true){
      const {done,value}=await reader.read();
      if(done) break;
      bytes+=value.byteLength;
      if(bytes>512){await reader.cancel();return empty(413);}
      raw+=decoder.decode(value,{stream:true});
    }
    hit=JSON.parse(raw+decoder.decode());
  } catch {return empty(400);}
  return empty(await ingest(db,hit));
}

export async function privateReport(request,db,signedIn) {
  if(typeof signedIn!=="function" || !await signedIn(request.headers)) return json({error:"Sign in to view visits."},401);
  const params=new URL(request.url).searchParams;
  const now=Date.now(), today=dayAt(now);
  const range=params.has("from") || params.has("to") ? [params.get("from"),params.get("to")] : periods(today).week;
  if(!allowedRange(range,today)) return json({error:"Choose dates within the last 90 days."},400);
  return json(await readReport(db,range,now));
}
