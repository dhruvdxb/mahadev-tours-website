import SponsorBanner, { SponsoredItems } from "@/components/SponsorBanner";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getArticle,website } from "@/lib/journal";
import ArticleText from "@/components/ArticleText";
import { PostDate } from "@/components/Posts";
import "../../article.css";

type Props={params:Promise<{slug:string}>};
export const dynamic="force-dynamic";
const brand="Mahadev Tour & Travels";
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const post=await getArticle((await params).slug);
 if(!post)return {title:"Article unavailable",robots:{index:false}};
 const title=post.seoTitle||post.title+" | "+brand,description=post.description||post.summary;
 const url=website+"/blog/"+post.slug;
 const images=[{url:new URL(post.image,website).href,alt:post.alt||post.title}];
 return {title,description,alternates:{canonical:url},
   openGraph:{title,description,images,url,siteName:brand,type:"article",section:post.category,publishedTime:new Date(post.publishedAt).toISOString()},
   twitter:{card:"summary_large_image",title,description,images}};
}
export default async function BlogDetail({params}:Props){
 const post=await getArticle((await params).slug);
 if(!post)notFound();
 // Keep each heading together with its paragraphs and lists.
 const sections=post.body.split(/(?=^## )/m).filter(section=>section.trim());
 const data={"@context":"https://schema.org","@type":"BlogPosting",headline:post.title,description:post.description||post.summary,
   datePublished:new Date(post.publishedAt).toISOString(),dateModified:new Date(post.updatedAt).toISOString(),image:new URL(post.image,website).href,
   articleSection:post.category,author:{"@type":"Organization",name:brand},mainEntityOfPage:website+"/blog/"+post.slug};
 return <main className="min-h-screen bg-white pt-32 pb-32">
   <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>
   <article className="mx-auto max-w-5xl px-5 wrap-anywhere sm:px-8">
     <header className="mx-auto max-w-3xl">
       <Link className="font-semibold text-primary-dark hover:underline" href="/blog">All articles</Link>
       <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-gray-600">
        <span className="rounded-full bg-teal-50 px-3 py-1 font-semibold text-primary-dark">{post.category}</span>
        <PostDate value={post.publishedAt}/>
       </div>
       <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight md:text-5xl">{post.title}</h1>
       <p className="mt-5 text-lg leading-relaxed text-gray-600">{post.summary}</p>
     </header>
     <Image src={post.image} alt={post.alt||post.title} unoptimized width={1400} height={788} loading="eager" className="my-8 h-auto max-h-[76vh] w-full rounded-2xl bg-gray-50 object-contain"/>
     <div className="mx-auto max-w-3xl text-lg leading-relaxed text-gray-700">
       <SponsoredItems slot="blog">
         {sections.map((body,index)=><ArticleText key={index} body={body}/>)}
       </SponsoredItems>
       <Link href="/packages" className="mt-9 inline-block rounded-full bg-primary px-6 py-3 text-base font-semibold text-white hover:bg-primary-dark">Explore tour packages</Link>
     </div>
     <SponsorBanner slot="blog" />
   </article>
 </main>;
}
