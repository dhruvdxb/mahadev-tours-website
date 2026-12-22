import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { getTours } from "@/lib/get-tours";
import { getArticles } from "@/lib/journal";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const {packages}=await getTours();
 const entries:MetadataRoute.Sitemap=["/","/about","/packages","/vehicles","/gallery","/reviews","/blog","/faq","/contact","/terms-and-conditions"].map(path=>({url:siteUrl+path}));
 for(const p of packages)entries.push({url:siteUrl+"/packages/"+p.id});
 for(let page=1;page<=100;page++){const {posts,more,unavailable}=await getArticles(page);if(unavailable)break;for(const p of posts)entries.push({url:siteUrl+"/blog/"+p.slug,lastModified:new Date(p.updatedAt||p.publishedAt)});if(!more)break;}
 return entries;
}
