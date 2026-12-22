import { pageSeo } from "@/lib/seo";
import Posts from "@/components/Posts";
export const dynamic="force-dynamic";
export default async function Blog({searchParams}:{searchParams:Promise<{page?:string}>}){
 const page=Math.min(10000,Math.max(1,Math.floor(Number((await searchParams).page))||1));
 return <main><Posts page={page}/></main>;
}

export const metadata=pageSeo("/blog","Travel blog","Trip ideas, pilgrimage guides and practical travel tips.");
