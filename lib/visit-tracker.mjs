import {dayAt,dayMs,pageName,validHit,validId} from "./visit-data.mjs";

const storeKey="mt-visitor-v1";
export const reviewKey="mt-review-events-v1";
const official = ["www.mahadevtourandtravelssurat.in","mahadevtourandtravelssurat.in"];
function sourceOf(referrer, location) {
  // Resolve only known campaign pairs on entry. Never send or persist URL parameters.
  const params = new URLSearchParams(location.search);
  const source = params.get("utm_source")?.toLowerCase();
  const medium = params.get("utm_medium")?.toLowerCase();
  if (medium === "social" && ["whatsapp", "instagram", "facebook"].includes(source)) return "Social";
  if (source === "google" && medium === "organic") return "Search";
  if(!referrer) return "Direct";
  try {
    const host=new URL(referrer).hostname;
    if(host===location.hostname || official.includes(host)) return "Direct";
    if(/(^|\.)(google\.(com|co\.in|in)|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host)) return "Search";
    if(/(^|\.)(instagram\.com|facebook\.com|whatsapp\.com|youtube\.com|t\.co|x\.com)$/.test(host)) return "Social";
    return "Referral";
  } catch { return "Direct"; }
}

// No tracker state leaves the browser on preview deployments.
export function recordVisit(win, path, kind="view", preview=false) {
  try {
    const page=pageName(path);
    if(!page || win.document.prerendering) return;
    const {navigator:nav,location}=win;
    if(preview) {
      const saved=win.sessionStorage.getItem(reviewKey);
      if(!saved || official.includes(location.hostname)) return;
      const list=JSON.parse(saved);
      if(!Array.isArray(list)) return;
      // A separate per-tab sandbox, explicitly enabled on the preview page.
      const now=Date.now(), last=list.at(-1);
      const entry={browser:last?.browser||win.crypto.randomUUID(),
        session:last && now-last.at<1800000 ? last.session : win.crypto.randomUUID(),
        page,kind,source:"Direct"};
      if(validHit(entry)) win.sessionStorage.setItem(reviewKey,JSON.stringify([...list.slice(-499),{...entry,day:dayAt(now),at:now}]));
      return;
    }
    if(location.protocol!=="https:" || !official.includes(location.hostname) || location.port ||
        nav.webdriver || nav.globalPrivacyControl || nav.doNotTrack==="1" || win.doNotTrack==="1" ||
        /bot\b|crawler|spider|lighthouse|headless|preview/i.test(nav.userAgent)) return;
    const now=Date.now();
    const storage=win.localStorage;
    let state;
    try {state=JSON.parse(storage.getItem(storeKey)||"null");} catch {}
    if(!validId(state?.browser) || !(now>=state.created && now-state.created<90*dayMs)){
      state={browser:win.crypto.randomUUID(),created:now};
    }
    if(!validId(state.session) || !(now>=state.at && now-state.at<1800000)){
      state.session=win.crypto.randomUUID();
      state.source=sourceOf(win.document.referrer,location);
    }
    state.at=now;
    const hit={browser:state.browser,session:state.session,source:state.source,page,kind};
    if(!validHit(hit)) return;
    storage.setItem(storeKey,JSON.stringify(state));
    void win.fetch("/api/traffic",{
      method:"POST",body:JSON.stringify(hit),credentials:"omit",referrerPolicy:"origin",
      headers:{"Content-Type":"application/json"},keepalive:true,redirect:"error"
    }).catch(()=>{});
  } catch { /* Disabled storage and network failures must not interrupt bookings. */ }
}
