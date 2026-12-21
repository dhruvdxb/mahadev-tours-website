const domains = {
 facebook:["facebook.com","www.facebook.com","m.facebook.com","fb.com"],
 instagram:["instagram.com","www.instagram.com"],
 whatsapp:["wa.me","api.whatsapp.com","www.whatsapp.com","whatsapp.com","chat.whatsapp.com"],
 youtube:["youtube.com","www.youtube.com","m.youtube.com","youtu.be"],
};
export type Network = keyof typeof domains;
export type Links = Record<Network,string>;
export const defaults:Links={facebook:"",instagram:"",whatsapp:"https://wa.me/919998653276",youtube:""};
export const networks=Object.keys(domains) as Network[];
export function isProfile(key:Network, value:string) {
 try {
  const u=new URL(value);
  return u.protocol==="https:" && domains[key].includes(u.hostname) && !u.port && !u.username && !u.password &&
    u.pathname.length>1 && !/^\/(?:l\.php|redirect|out|url|sharer)(?:\/|$)/i.test(u.pathname);
 }catch{return false}
}
