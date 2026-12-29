import {allowedRange,dayAt,shiftDay,validHit} from "../../lib/visit-data.mjs";
import {reportRows} from "../../lib/visit-report.mjs";

// Only server time determines day and retention. Batches are transactional in D1.
// Separate totals from pseudonymous attendance, so pages and clicks have no visitor keys.
async function digest(id) {
  const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mt-visits-v1:"+id));
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
}
export async function ingest(db,hit,now=Date.now()) {
  if(!validHit(hit)) return 400;
  const day=dayAt(now), bucket=Math.floor(now/60000), cutoff=shiftDay(day,-89);
  const browser=await digest(hit.browser);
  const prepare=(sql,...values)=>db.prepare(sql).bind(...values);
  const gate="(SELECT hits FROM mt_limits WHERE bucket=? AND browser=?)<=60";
  const batch=[
    prepare("INSERT INTO mt_limits(bucket,browser,hits) VALUES (?,?,1) ON CONFLICT(bucket,browser) DO UPDATE SET hits=min(hits+1,61) RETURNING hits",bucket,browser),
    prepare("INSERT INTO mt_counts(day,metric,n) SELECT ?,?,1 WHERE "+gate+" ON CONFLICT(day,metric) DO UPDATE SET n=n+1",
      day,hit.kind==="view"?hit.page:hit.kind,bucket,browser)
  ];
  if(hit.kind==="view"){
    batch.push(prepare("INSERT OR IGNORE INTO mt_activity(day,browser,session,source) SELECT ?,?,?,? WHERE "+gate,
      day,browser,await digest(hit.session),hit.source,bucket,browser));
  }
  batch.push(
    prepare("DELETE FROM mt_limits WHERE bucket<?",bucket-1),
    prepare("DELETE FROM mt_activity WHERE day<?",cutoff),
    prepare("DELETE FROM mt_counts WHERE day<?",cutoff)
  );
  const [rate]=await db.batch(batch);
  return rate.results[0].hits>60 ? 429 : 204;
}

export async function readReport(db,range,now=Date.now()) {
  if(!allowedRange(range,dayAt(now))) throw new RangeError("Invalid dates");
  const query=(sql)=>db.prepare(sql).bind(...range);
  const [total,days,channels,totals]=await db.batch([
    query("SELECT COUNT(DISTINCT browser) AS n FROM mt_activity WHERE day BETWEEN ? AND ?"),
    query("SELECT day,COUNT(DISTINCT browser) AS n FROM mt_activity WHERE day BETWEEN ? AND ? GROUP BY day"),
    query("SELECT source,COUNT(*) AS n FROM (SELECT session,MIN(source) AS source FROM mt_activity WHERE day BETWEEN ? AND ? GROUP BY session) GROUP BY source"),
    query("SELECT metric,SUM(n) AS n FROM mt_counts WHERE day BETWEEN ? AND ? GROUP BY metric")
  ]);
  return reportRows(range,total.results[0].n,days.results,channels.results,totals.results);
}
