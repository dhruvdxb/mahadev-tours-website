import type { Metadata } from "next";
export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://mahadev-tours-website.vercel.app").origin;
export const brand = "Mahadev Tour & Travels";
export function pageSeo(path:string,title:string,description:string):Metadata {
 const url=siteUrl+path;
 const full=title+" | "+brand;
 const images=[{url:siteUrl+"/share/somnath.jpg",width:1200,height:630}];
 return {title:full,description,alternates:{canonical:url},openGraph:{title:full,description,url,siteName:brand,type:"website",images},twitter:{card:"summary_large_image",title:full,description,images}};
}
