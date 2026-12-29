import {allowedRange,dayAt,emptyActions,shiftDay,validHit} from "./visit-data.mjs";

const ranked = map => Array.from(map).sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]));
const add = (map,key,n) => map.set(key,(map.get(key)||0)+n);

export function reportRows(range, visitors, days, channels, totals) {
  const counts=new Map(days.map(d=>[d.day,d.n]));
  const events=emptyActions(), pages=new Map(), packages=new Map(), byChannel=new Map();
  let views=0, sessions=0, packageViews=0;
  for(const {source,n} of channels) {
    sessions+=n;
    add(byChannel,source,n);
  }
  for (const {metric,n} of totals) {
    if (metric.startsWith("/")) {
      add(pages,metric,n);
      views+=n;
      if (metric.startsWith("/packages/")) {
        packageViews+=n;
        add(packages,metric,n);
      }
    } else if(Object.hasOwn(events,metric)) events[metric]+=n;
  }
  const daily=[];
  for(let day=range[0]; day<=range[1]; day=shiftDay(day,1)) daily.push([day,counts.get(day)||0]);
  return {range,visitors,views,packageViews,sessions,events,daily,
    pages:ranked(pages),packages:ranked(packages),channels:ranked(byChannel)};
}

// The preview only reads events created within this browser tab.
export function previewReport(hits,range,today=dayAt(Date.now())) {
  if(!allowedRange(range,today)) throw new Error("Choose dates within the last 90 days.");
  const browsers=new Set(), days=new Map(), channels=new Map(), totals=new Map();
  for (const {day,at,...hit} of hits) {
    if(!validHit(hit) || day<range[0] || day>range[1] || !Number.isFinite(at) || dayAt(at)!==day) continue;
    if(hit.kind==="view") {
      browsers.add(hit.browser);
      if(!days.has(day)) days.set(day,new Set());
      days.get(day).add(hit.browser);
      channels.set(hit.session,hit.source);
    }
    add(totals,hit.kind==="view"?hit.page:hit.kind,1);
  }
  return reportRows(range,browsers.size,Array.from(days,([day,s])=>({day,n:s.size})),
    Array.from(channels.values(),source=>({source,n:1})),Array.from(totals,([metric,n])=>({metric,n})));
}

export const actionLabels = {
  whatsapp_click:"WhatsApp clicks",phone_click:"Phone clicks",
  itinerary_download:"PDF download clicks",generate_lead:"Enquiries sent"
};
export function reportCsv(r,sample=false) {
  const rows=[
    [sample?"Mahadev • Preview only":"Mahadev Tour & Travels",...r.range,"IST"],
    ["Estimated visitors",r.visitors],["Page views",r.views],["Sessions",r.sessions],["Package views",r.packageViews],
    ...Object.entries(actionLabels).map(([k,label])=>[label,r.events[k]]),
    [],["Day","Visitors"],...r.daily,[],["Page","Views"],...r.pages,
    [],["Package path","Views"],...r.packages,[],["Channel","Sessions"],...r.channels
  ];
  return "\uFEFF"+rows.map(row=>row.map(item=>'"'+String(item).replaceAll('"','""')+'"').join(",")).join("\r\n");
}
