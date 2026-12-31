import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {randomUUID} from "node:crypto";
import {dayAt,dayMs,periods,shiftDay,validHit,allowedRange} from "../lib/visit-data.mjs";
import {examples} from "../lib/visit-examples.mjs";
import {previewReport,reportCsv} from "../lib/visit-report.mjs";
import {recordVisit,reviewKey} from "../lib/visit-tracker.mjs";
import {readReport,ingest} from "../integrations/visitors/store.mjs";
import {privateReport,writeVisit} from "../integrations/visitors/handlers.mjs";

function dbMock(){
  const db=new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../integrations/visitors/schema.sql",import.meta.url),"utf8"));
  return {
    prepare(sql){return {bind(...args){return ()=>({results:db.prepare(sql).all(...args)})}}},
    async batch(queries){
      db.exec("BEGIN");
      try{const output=queries.map(f=>f());db.exec("COMMIT");return output}
      catch(e){db.exec("ROLLBACK");throw e}
    },db
  };
}
function browser(){
  const storage=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}};
  const posts=[];
  return {location:new URL("https://www.mahadevtourandtravelssurat.in/packages/9?phone=private"),navigator:{userAgent:"browser"},
    crypto:{randomUUID},localStorage:storage(),sessionStorage:storage(),document:{referrer:"https://www.google.co.in/search?q=private"},
    posts,fetch:async(url,opt)=>{posts.push({url,opt,body:JSON.parse(opt.body)})}};
}
test("production tracker sends no personal fields and isolates opt-outs, bot traffic and previews",()=>{
  const win=browser();
  for (const p of ["/admin","/private","/api/login","/contact?name=private","/packages/user-data","/blog/../../test"]) recordVisit(win,p);
  for(const flag of ["globalPrivacyControl","webdriver","doNotTrack"]){
    win.navigator[flag]="1";recordVisit(win,"/");delete win.navigator[flag];
  }
  win.navigator.userAgent="Googlebot";recordVisit(win,"/");win.navigator.userAgent="browser";
  assert.equal(win.posts.length,0);
  recordVisit(win,"/packages/9");
  recordVisit(win,"/contact","generate_lead");
  recordVisit(win,"/blog/somnath-tour");
  const [a,b,c]=win.posts;
  assert.equal(a.url,"/api/traffic");assert.equal(a.opt.credentials,"omit");
  assert.equal(a.opt.referrerPolicy,"origin");assert.equal(a.body.source,"Search");
  assert.equal(a.body.browser,b.body.browser);assert.equal(a.body.session,b.body.session);assert.equal(c.body.page,"/blog");
  assert.ok(!JSON.stringify(win.posts).includes("private"));
  assert.ok(!validHit({...a.body,name:"user"}));
  const state=JSON.parse(win.localStorage.getItem("mt-visitor-v1"));
  state.at=Date.now()-1800001;
  win.localStorage.setItem("mt-visitor-v1",JSON.stringify(state));
  recordVisit(win,"/reviews");assert.notEqual(win.posts.at(-1).body.session,state.session);
  state.created=Date.now()-91*dayMs;
  win.localStorage.setItem("mt-visitor-v1",JSON.stringify(state));
  recordVisit(win,"/");assert.notEqual(win.posts.at(-1).body.browser,state.browser);
  win.location=new URL("https://branch.vercel.app");
  recordVisit(win,"/");recordVisit(win,"/","view",true);
  assert.equal(win.sessionStorage.getItem(reviewKey),undefined);
  win.sessionStorage.setItem(reviewKey,"[]");
  recordVisit(win,"/packages/9","view",true);recordVisit(win,"/packages/9","view",true);
  assert.equal(win.posts.length,5);
  const log=JSON.parse(win.sessionStorage.getItem(reviewKey));
  const report=previewReport(log,periods(dayAt(Date.now())).today);
  assert.deepEqual([report.visitors,report.views,report.packageViews,report.sessions],[1,2,2,1]);
  assert.match(reportCsv(report,true),/Preview only/);
});
test("IST rollover, custom ranges and unique visitor counts across days",async()=>{
  const db=dbMock(), now=Date.parse("2026-12-29T18:30:00Z"), today=dayAt(now), p=periods(today);
  assert.equal(today,"2026-12-30");assert.equal(dayAt(now-1),"2026-12-29");
  assert.ok(!allowedRange(["2026-12-31","2026-12-31"],today));
  assert.ok(!allowedRange(["2026-11-31",today],today));
  assert.ok(!allowedRange([shiftDay(today,-90),today],today));
  assert.ok(allowedRange([shiftDay(today,-89),today],today));
  const hit={page:"/packages/9",kind:"view",browser:randomUUID(),session:randomUUID(),source:"Search"};
  assert.equal(await ingest(db,hit,now-1),204);
  assert.equal(await ingest(db,hit,now),204);
  await ingest(db,{...hit,session:randomUUID()},now);
  await ingest(db,{...hit,session:randomUUID(),browser:randomUUID(),page:"/"},now);
  for(const kind of ["whatsapp_click","phone_click","itinerary_download","generate_lead"]) await ingest(db,{...hit,kind},now);
  const r=await readReport(db,p.week,now);
  assert.deepEqual([r.visitors,r.sessions,r.views,r.packageViews],[2,3,4,3]);
  assert.deepEqual(r.daily.map(d=>d[1]),[0,0,0,0,0,1,2]);
  assert.deepEqual(Object.values(r.events),[1,1,1,1]);assert.equal(r.channels[0][1],3);
  assert.deepEqual(r.packages,[["/packages/9",3]]);
  assert.ok(!JSON.stringify(r).includes(hit.browser));assert.ok(!reportCsv(r).includes(hit.session));
  assert.equal((await readReport(db,p.yesterday,now)).visitors,1);
  await ingest(db,hit,now+91*dayMs);
  assert.equal(db.db.prepare("SELECT COUNT(*) AS n FROM mt_activity").get().n,1);
  assert.equal(db.db.prepare("SELECT COUNT(*) AS n FROM mt_counts").get().n,1);
  db.db.close();
});
test("private reports reject anonymous access and public input stays write-only, bounded and validated",async()=>{
  const db=dbMock(),win=browser();
  recordVisit(win,"/gallery");
  const item=win.posts[0].body,url="https://example.test/api/visits";
  const send=(v,headers={})=>writeVisit(new Request(url,{method:"POST",headers:{"Content-Type":"application/json","X-Mahadev-Source":"website-v1",...headers},body:JSON.stringify(v)}),db);
  assert.equal((await privateReport(new Request(url),db,async()=>false)).status,401);
  assert.equal((await privateReport(new Request(url+"?from=bad"),db,async()=>true)).status,400);
  assert.equal((await send({...item,phone:"private"})).status,400);
  assert.equal((await send({...item,page:"/admin"})).status,400);
  assert.equal((await send(item,{origin:"https://other.test"})).status,400);
  assert.equal((await send(item,{"X-Mahadev-Source":""})).status,400);
  assert.equal((await send({junk:"x".repeat(1200)})).status,413);
  for(let i=0;i<60;i++)assert.equal(await ingest(db,item,1700000000000),204);
  assert.equal(await ingest(db,item,1700000000000),429);
  assert.equal(db.db.prepare("SELECT n FROM mt_counts").get().n,60);
  const sent=await send(item);assert.equal(sent.status,204);assert.equal(await sent.text(),"");
  const res=await privateReport(new Request(url),db,async()=>true);
  assert.match(res.headers.get("cache-control"),/no-store/);
  assert.equal((await res.json()).views,1);db.db.close();
});
test("database summaries match the interactive preview across every preset",async()=>{
  const db=dbMock(), today="2026-12-29", now=Date.parse(today);
  const hits=examples(today,[1,2,3]).filter((h,i)=>i%17===0).reverse();
  for(const {at,day,...hit} of hits){
    assert.equal(dayAt(at),day);
    assert.equal(await ingest(db,hit,at),204);
  }
  for (const range of Object.values(periods(today))){
    const expected=previewReport(hits,range,today),found=await readReport(db,range,now);
    assert.deepEqual(found,expected);
  }
  db.db.close();
});

test("site event → same-origin relay → SQLite → protected admin report", async (t)=>{
  const { POST }=await import("../app/api/traffic/route.ts");
  const db=dbMock(),win=browser(),site=win.location.origin;
  const prev=process.env.VERCEL_ENV;
  t.after(()=>{if(prev==null)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=prev;db.db.close()});
  const relay=(opt,origin=site)=>POST(new Request(site+"/api/traffic",{
    ...opt,headers:{...opt.headers,origin,"sec-fetch-site":"same-origin",cookie:"test=private","user-agent":"Test browser"}
  }));
  const downstream=t.mock.method(globalThis,"fetch",async (url,opt)=>{
    assert.equal(new URL(url).pathname,"/api/visits");
    assert.ok(!JSON.stringify(opt).includes("private"));
    assert.ok(!new Headers(opt.headers).has("cookie"));
    return writeVisit(new Request(url,opt),db);
  });
  recordVisit(win,"/");recordVisit(win,"/packages/9");
  recordVisit(win,"/packages/9","itinerary_download");recordVisit(win,"/contact","generate_lead");
  const first=win.posts[0].opt;
  process.env.VERCEL_ENV="preview";
  assert.equal((await relay(first)).status,403);
  process.env.VERCEL_ENV="production";
  assert.equal((await relay(first,"https://wrong.example")).status,403);
  assert.equal((await relay({...first,body:JSON.stringify({...win.posts[0].body,email:"private"})})).status,400);
  assert.equal((await relay({...first,headers:{...first.headers,"sec-gpc":"1"}})).status,204);
  assert.equal(downstream.mock.callCount(),0);
  for (const {opt} of win.posts) assert.equal((await relay(opt)).status,204);
  assert.equal(downstream.mock.callCount(),4);
  const url="https://example.test/api/visits";
  const response=await privateReport(new Request(url),db,async()=>true);
  const r=await response.json();
  assert.deepEqual([r.visitors,r.sessions,r.views,r.packageViews,r.events.itinerary_download,r.events.generate_lead],[1,1,2,1,1,1]);
  assert.equal(r.channels[0][0],"Search");
  assert.ok(!JSON.stringify(r).includes(win.posts[0].body.browser));
});

test("known shared links retain their channel without sending campaign values or overriding an active session", () => {
  for (const [params, channel] of [
    ["utm_source=whatsapp&utm_medium=social", "Social"],
    ["utm_source=instagram&utm_medium=social", "Social"],
    ["utm_source=google&utm_medium=organic", "Search"],
    ["utm_source=unknown&utm_medium=social", "Direct"],
    ["utm_source=whatsapp&utm_medium=cpc", "Direct"],
  ]) {
    const win = browser();
    win.document.referrer = "";
    win.location.search = params + "&utm_content=private";
    recordVisit(win, "/packages/9");
    win.location.search = "?utm_source=facebook&utm_medium=social";
    recordVisit(win, "/contact", "generate_lead");
    assert.deepEqual(win.posts.map(x => x.body.source), [channel, channel]);
    assert.doesNotMatch(JSON.stringify(win.posts), /utm_|private/);
  }
});
