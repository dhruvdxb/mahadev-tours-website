import { SponsoredItems } from "@/components/SponsorBanner";
import Link from "next/link";
import Image from "next/image";
import { dayGuides } from "@/lib/day-guides";
import { getArticles } from "@/lib/journal";

export function PostDate({value}:{value:number}){
  return <time dateTime={new Date(value).toISOString()}>{new Date(value).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"})}</time>;
}
export default async function Posts({page=1}:{page?:number}){
  return <PostList page={page} articles={await getArticles(page)} />;
}

export function PostList({articles,home=false,page=1}:{
  articles: Awaited<ReturnType<typeof getArticles>>; home?: boolean; page?: number;
}){
  const {more,unavailable}=articles;
  const guides = page === 1 ? dayGuides.map(guide => ({
    ...guide, slug: "guides/" + guide.slug, publishedAt: undefined,
  })) : [];
  // Preserve the homepage limit and the CMS page boundaries.
  const combined = [...articles.posts, ...guides];
  const posts = home ? combined.slice(0, 3) : combined;
  const Heading=home?"h2":"h1";
  const Title=home?"h3":"h2";
  const cards=posts.map(p=><article key={p.slug} className="group editorial-card relative flex min-w-0 flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
    <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
      <Image alt={p.alt||p.title} fill src={p.image} unoptimized sizes="(max-width:640px) 95vw, (max-width:1023px) 47vw, 390px" className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"/>
    </div>
    <div className="flex flex-1 flex-col p-6">
      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
        <span className="rounded-full bg-teal-50 px-3 py-1 font-semibold text-primary-dark wrap-anywhere">{p.category}</span>
        {p.publishedAt ? <PostDate value={p.publishedAt}/> : null}
      </div>
      <Title className="mt-4 editorial-title text-xl leading-snug font-bold tracking-tight wrap-anywhere">{p.title}</Title>
      <p className="mt-3 mb-6 line-clamp-4 leading-relaxed text-gray-600 wrap-anywhere">{p.summary}</p>
      <Link href={"/blog/"+p.slug} aria-label={"Read More about "+p.title} className="mt-auto w-fit rounded-full border border-teal-700 px-5 py-2.5 text-sm font-semibold text-primary-dark transition-colors after:absolute after:inset-0 group-hover:bg-primary group-hover:text-white">Read more</Link>
    </div>
  </article>);
  return <section className={home?"bg-white py-16":"min-h-screen bg-background pt-32 pb-28 md:pt-36"}>
    <div className={home?"mx-auto w-[var(--wrap)] max-w-[1340px]":"page-wrap"}>
      <div className={home?"mb-9 flex flex-wrap items-center justify-between gap-4":"page-intro"}>
        {!home&&<p className="page-kicker">Travel inspiration</p>}
        <Heading className={"font-extrabold tracking-tight text-gray-900 "+(home?"text-3xl md:text-4xl":"text-4xl md:text-5xl")}>{home?"Latest from our blog":"Travel blog"}</Heading>
        {home&&<Link href="/blog" className="font-semibold text-primary-dark hover:underline">View all articles</Link>}
      </div>
      {unavailable && posts.length > 0 && !home && <p className="mb-6 text-gray-600" role="status">Some articles are temporarily unavailable.</p>}
      {posts.length?<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {home ? cards : <SponsoredItems slot="blog">{cards}</SponsoredItems>}
      </div>:<p className="rounded-2xl border border-border bg-muted p-8 text-gray-600">{unavailable?"Articles are temporarily unavailable. Please try again shortly.":"No articles have been published here yet."}</p>}
      {!home&&(more||page>1)&&<nav className="mt-8 flex gap-8 font-bold text-primary-dark" aria-label="Blog pages">
        {page>1&&<Link href={page===2?"/blog":"/blog?page="+(page-1)}>Newer articles</Link>}
        {more&&<Link href={"/blog?page="+(page+1)}>Older articles</Link>}
      </nav>}
    </div>
  </section>;
}
