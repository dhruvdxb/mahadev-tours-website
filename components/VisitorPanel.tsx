"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Users, Eye, CalendarDays, Download, MapPinned, MousePointerClick, Phone, MessageCircle, FileDown, MailCheck, RefreshCw } from "lucide-react";
import { dayAt, periods, shiftDay, allowedRange } from "../lib/visit-data.mjs";
import { previewReport, actionLabels, reportCsv } from "../lib/visit-report.mjs";
import { reviewKey, recordVisit } from "../lib/visit-tracker.mjs";
import { examples } from "../lib/visit-examples.mjs";
import s from "./VisitorPanel.module.css";

type Pair=[string,number];
type Report={visitors:number;views:number;sessions:number;packageViews:number;daily:Pair[];
  channels:Pair[];pages:Pair[];packages:Pair[];events:Record<string,number>;range:string[]};
type Tour={id:number;title:string};
const labels={today:"Today",yesterday:"Yesterday",week:"Last 7 days",month:"Last 30 days",thisMonth:"This month",lastMonth:"Last month",custom:"Custom dates"};
type Period=keyof typeof labels;
const n=(value:number)=>value.toLocaleString("en-IN");
const date=(value:string)=>new Date(value).toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"UTC"});
const icons=[MessageCircle,Phone,FileDown,MailCheck];

function Ranking({title,rows,unit}:{title:string;rows:Pair[];unit:string}) {
  return <section className={s.card}>
    <div className={s.row}><h2>{title}</h2><span>{unit}</span></div>
    {rows.length===0 && <p>No activity in this period.</p>}
    {rows.slice(0,6).map(([name,value],i)=><div key={i} className={s.rank}>
      <div className={s.row}><span>{name}</span><b>{n(value)}</b></div>
      <div className={s.line}><span style={{width:100*value/Math.max(rows[0][1],1)+"%"}}/></div>
    </div>)}
  </section>;
}

function Trend({daily}:{daily:Pair[]}) {
  const [focus,set]=useState(-1);
  const selected=daily[focus]||daily[daily.length-1];
  const peak=Math.max(1,...daily.map(d=>d[1]));
  const ticks=Array.from(new Set([0,Math.floor(daily.length/2),daily.length-1]));
  return <section className={s.card}>
    <div className={s.row}><h2>Daily visitors</h2><span aria-live="polite">{date(selected[0])} · <b>{n(selected[1])}</b></span></div>
    <div className={s.plot}>
      <div><span>{n(peak)}</span><span>0</span></div>
      <div className={s.chart} onMouseLeave={()=>set(-1)}>
        {daily.map(([day,v],i)=><button key={day} type="button" aria-label={date(day)+", "+n(v)+" visitors"}
          aria-pressed={selected[0]===day} onFocus={()=>set(i)} onClick={()=>set(i)} onPointerEnter={()=>set(i)}>
          <span style={{height:100*v/peak+"%"}}/>
        </button>)}
      </div>
    </div>
    <div className={s.ticks}>{ticks.map(i=><span key={i}>{date(daily[i][0])}</span>)}</div>
    <p>Each browser counts once per day and once in the selected period.</p>
  </section>;
}

export default function VisitorPanel({tours,preview=false}:{tours:Tour[];preview?:boolean}) {
  const [period,choose]=useState<Period>("week");
  const [sample,switchSample]=useState(preview);
  const [refresh,update]=useState(0);
  const [report,show]=useState<Report|null>(null);
  const [error,warn]=useState("");
  const [today,setToday]=useState("");
  const [custom,setCustom]=useState<string[]>([]);
  const [stamp,setStamp]=useState("");
  useEffect(()=>{
    const clock=()=>setToday(dayAt(Date.now()));
    clock();
    const refreshNow=()=>{clock();update(r=>r+1)};
    window.addEventListener("pageshow",refreshNow);
    const timer=window.setInterval(()=>{if(!document.hidden)refreshNow()},60000);
    return ()=>{window.removeEventListener("pageshow",refreshNow);window.clearInterval(timer)};
  },[]);
  useEffect(()=>{
    if(!today) return;
    const controller=new AbortController();
    const range=period==="custom"?custom:periods(today)[period];
    async function load() {
      warn("");
      if(!allowedRange(range,today)){show(null);warn("Choose a date range within the last 90 days.");return}
      try{
        let data;
        if(preview){
          if(!sample && !sessionStorage.getItem(reviewKey))sessionStorage.setItem(reviewKey,"[]");
          const hits=sample ? examples(today,tours.length?tours.map(t=>t.id):[9,10,11]) : JSON.parse(sessionStorage.getItem(reviewKey)||"[]");
          data=previewReport(hits,range,today);
        } else {
          const response=await fetch("/api/visits?from="+range[0]+"&to="+range[1],{cache:"no-store",signal:controller.signal});
          if(!response.ok) throw Error(response.status===401?"Sign in again to view analytics.":"Could not load the report. Try refreshing.");
          data=await response.json();
        }
        if(!controller.signal.aborted){
          show(data);
          setStamp(new Date().toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",minute:"2-digit",hour12:true}).toUpperCase());
        }
      } catch(e) {if(!controller.signal.aborted){show(null);warn(preview?"Allow tab storage to test visits.":(e as Error).message)}}
    }
    void load();
    return ()=>controller.abort();
  },[today,custom,period,sample,preview,refresh,tours]);
  function save() {
    if(!report)return;
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([reportCsv(report,preview)],{type:"text/csv;charset=utf-8"}));
    link.download="Mahadev-"+(preview?"preview-":"")+"visitors-"+report.range.join("-to-")+".csv";
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
  }
  function trial(kind:string) {
    try{
      if(kind==="reset")sessionStorage.setItem(reviewKey,"[]");
      else recordVisit(window,"/packages/"+(tours[0]?.id||9),kind,true);
      choose("today");update(r=>r+1);
    }catch{warn("Allow tab storage to test visits.")}
  }
  function name([path,count]:Pair):Pair {
    const id=path.match(/^\/packages\/(\d+)$/)?.[1];
    const title=id ? tours.find(t=>t.id===Number(id))?.title||"Package "+id : path==="/"?"Homepage":path;
    return [title,count];
  }
  return <div className={s.panel}>
    {preview && <div className={s.brand}><div><Image unoptimized width={98} height={45} alt="Mahadev Tour & Travels" src="/mahadev-tour.webp"/><b>Analytics</b><span>Preview only</span></div></div>}
    <div className={s.wrap}>
    <div className={s.head}>
      <div><h1>Website visitors</h1><p>{preview ? sample?"Sample data · No live customer activity":"Test data · Saved in this tab only" : "Built-in analytics · Updates every minute"}</p></div>
      <div className={s.controls}>
        <select aria-label="Report period" value={period} onChange={e=>{
          const key=e.target.value as Period;
          if(key==="custom" && custom.length===0)setCustom(periods(today).week);
          choose(key);show(null);
        }} disabled={!today}>
          {Object.entries(labels).map(([k,v])=><option value={k} key={k}>{v}</option>)}
        </select>
        <button title="Refresh report" aria-label="Refresh report" onClick={()=>update(r=>r+1)}><RefreshCw/></button>
        <button className={s.solid} disabled={!report} onClick={save}><Download/>Export CSV</button>
      </div>
    </div>
    {preview && <div className={s.sandbox}>
      <div className={s.controls}>{[true,false].map(v=><button key={String(v)} aria-pressed={v===sample} onClick={()=>{if(sample!==v){show(null);switchSample(v);choose(v?"week":"today")}}}>{v?"Sample report":"Test my visits"}</button>)}</div>
      {!sample && <><p>Try two package views to see one visitor and two views. Test clicks stay in this tab. No messages are sent.</p>
        <div className={s.controls}><button onClick={()=>trial("view")}>Add package view</button><button onClick={()=>trial("whatsapp_click")}>Test WhatsApp click</button><button onClick={()=>trial("generate_lead")}>Test enquiry</button><button onClick={()=>trial("reset")}>Reset test</button><Link prefetch={false} href="/packages">Browse packages</Link></div></>}
    </div>}
    {period==="custom" && <div className={s.controls}>{["From","To"].map((label,i)=><label key={i}>{label} <input type="date" value={custom[i]||""} min={shiftDay(today,-89)} max={today} onChange={e=>{show(null);setCustom(custom.map((d,j)=>i===j?e.target.value:d))}}/></label>)}</div>}
    {error&&<p role="alert">{error}</p>}
    {!report&&!error&&<p role="status">Loading visitor report…</p>}
    {report&&<>
      <div className={s.note}>{Array.from(new Set(report.range)).map(date).join(" – ")} · Updated {stamp} IST</div>
      <div className={s.metrics}>
        {([["Estimated visitors",report.visitors,Users],["Page views",report.views,Eye],["Sessions",report.sessions,CalendarDays],["Package views",report.packageViews,MapPinned]] as const).map(([label,value,Icon])=>
          <section className={s.card} key={label}><div><Icon/>{label}</div><strong>{n(value)}</strong></section>)}
      </div>
      <div className={s.grid}>
        <Trend key={report.range.join()} daily={report.daily}/>
        <section className={s.card}><div className={s.row}><h2>Customer actions</h2><MousePointerClick/></div>
          {Object.entries(actionLabels).map(([k,label],i)=>{const Icon=icons[i];return <div className={s.action} key={k}><Icon/>{label}<b>{n(report.events[k])}</b></div>})}
          <p>Enquiries count successful form submissions. Clicks do not confirm bookings.</p>
        </section>
        <Ranking title="Most viewed packages" rows={report.packages.map(name)} unit="Views"/>
        <Ranking title="Traffic sources" rows={report.channels} unit="Sessions"/>
        <Ranking title="Popular pages" rows={report.pages.map(name)} unit="Views"/>
      </div>
      <p>Visitors are estimated by browser. A new session starts after 30 minutes of inactivity. Reports cover the last 90 days in India time.</p>
    </>}
    </div>
  </div>;
}
