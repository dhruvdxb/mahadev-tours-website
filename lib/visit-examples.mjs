import {dayMs,dayAt,sources} from "./visit-data.mjs";

// A reproducible example with repeat visits. Never insert this in the live database.
export function examples(today, ids) {
  const hits=[];
  const id=n=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0");
  const pages=["/","/packages",...ids.slice(0,5).map(i=>"/packages/"+i),"/gallery","/vehicles","/contact"];
  for(let i=0;i<90;i++) {
    const at=Date.parse(today)-i*dayMs, day=dayAt(at);
    const total=33+Math.round(12*Math.cos(i*.78)+8*Math.sin(i*1.97))+i%7;
    for(let j=0;j<total;j++) {
      const k=i*100+j;
      const hit={browser:id(j%4===0?j:500+k),session:id(20000+k),source:sources[j%10<5?1:j%10<8?0:j%2+2],day,at,kind:"view",page:"/"};
      hits.push(hit,{...hit,page:pages[(j*7+i)%pages.length]});
      if(j%2) hits.push({...hit,page:pages[(i+j)%Math.min(4,pages.length)]});
      for(const [kind,mod] of [["whatsapp_click",9],["phone_click",15],["itinerary_download",17],["generate_lead",31]]) {
        if(k%mod===0) hits.push({...hit,kind});
      }
    }
  }
  return hits;
}
