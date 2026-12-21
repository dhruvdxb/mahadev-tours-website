import { cache } from "react";
import { defaults, networks, isProfile, type Links } from "./site-links";

export type Summary = {
  title:string;slug:string;summary:string;image:string;category:string;alt:string;
  publishedAt:number;updatedAt:number;
};
type Article = Summary & {body:string;seoTitle:string;description:string};
const origin="https://mahadev-tours-client.floralimage128.chatgpt.site";
export const website=new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim()||"https://mahadev-tours-website.vercel.app").origin;
const slugFormat=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
async function fetchJournal<T>(args:Record<string,string>):Promise<T>{
  const response=await fetch(origin+"/api/journal?"+new URLSearchParams(args),{
    cache:"no-store",credentials:"omit",redirect:"error",signal:AbortSignal.timeout(5000)
  });
  if(!response.ok)throw new Error("Journal unavailable");
  return response.json();
}
function clean<T extends Summary>(p:T):T{
  if(!p.publishedAt||!Number.isSafeInteger(p.publishedAt)||"revision" in p||"published" in p||!slugFormat.test(p.slug)||
    ![p.title,p.summary,p.category,p.alt,p.image,p.slug].every(v=>typeof v==="string"))throw Error("Invalid article");
  if(/^\/api\/journal\/[a-f0-9-]{36}\.webp$/.test(p.image))return {...p,image:origin+p.image};
  if(/^\/banners\/[a-z]+\.webp$/.test(p.image))return p;
  throw Error("Invalid cover");
}
export const getSocial=cache(async function getSocial(){
  try{
    const {links}=await fetchJournal<{links:Links}>({social:"1"});
    const valid={...defaults};
    for(const key of networks)valid[key]=typeof links[key]==="string"&&isProfile(key,links[key])?links[key]:"";
    return valid;
  }catch{return defaults}
});
export async function getArticles(page=1,home=false){
  try{
    const {posts,more}=await fetchJournal<{posts:Summary[];more:boolean}>({page:String(page),limit:home?"3":"9"});
    return {posts:posts.slice(0,home?3:9).map(clean),more,unavailable:false};
  }catch{return {posts:[],more:false,unavailable:true}}
}
export const getArticle=cache(async (slug:string)=>{
  if(!slugFormat.test(slug)||slug.length>100)return null;
  const {post}=await fetchJournal<{post:Article|null}>({slug});
  return post&&post.slug===slug&&typeof post.body==="string"?clean(post):null;
});
