import Posts from "@/components/Posts";
export const dynamic="force-dynamic";
export const metadata={title:"Travel blog | Mahadev Tour & Travels",description:"Trip ideas, pilgrimage guides and practical tips for group tours from Surat."};
export default async function Blog({searchParams}:{searchParams:Promise<{page?:string}>}){
 const page=Math.min(10000,Math.max(1,Math.floor(Number((await searchParams).page))||1));
 return <main><Posts page={page}/></main>;
}
