import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { brand, siteUrl } from "@/lib/seo";
import { PostDate } from "./Posts";
import JsonLd from "./JsonLd";
import Breadcrumbs from "./Breadcrumbs";
import ArticleText from "./ArticleText";
import { SponsoredItems } from "./SponsorBanner";
import "@/app/article.css";

type Article = {
  title: string; description: string; summary: string; image: string; alt: string;
  body: string; category: string; seoTitle?: string; publishedAt?: number; updatedAt?: number;
};

export function articleMetadata(post: Article, path: string): Metadata {
  const title = post.seoTitle || post.title + " | " + brand;
  const description = post.description || post.summary;
  const url = siteUrl + path;
  const images = [{ url: new URL(post.image, siteUrl).href, alt: post.alt || post.title }];
  return {
    title, description, alternates: { canonical: url },
    openGraph: {
      title, description, images, url, siteName: brand, type: "article", section: post.category,
      publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function TravelArticle({ post, path, cta = { href: "/packages", label: "Explore tour packages" } }: {
  post: Article; path: string; cta?: { href: string; label: string };
}) {
  // An imported Markdown title would duplicate the page's own h1.
  const sections = post.body.trimStart().replace(/^# [^\n]*(?:\n|$)/, "")
    .split(/(?=^## )/m).filter(section => section.trim());
  return <main className="min-h-screen bg-white pt-32 pb-32">
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "BlogPosting",
      headline: post.title, description: post.description || post.summary,
      datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
      dateModified: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
      image: new URL(post.image, siteUrl).href, articleSection: post.category,
      author: { "@type": "Organization", name: brand, url: siteUrl + "/about" },
      publisher: { "@id": siteUrl + "/#agency" }, mainEntityOfPage: siteUrl + path,
    }} />
    <article className="mx-auto max-w-5xl px-5 wrap-anywhere sm:px-8">
      <header className="mx-auto max-w-3xl">
        <Breadcrumbs section="Travel blog" href="/blog" current={post.title} />
        <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-gray-600">
          <span className="rounded-full bg-teal-50 px-3 py-1 font-semibold text-primary-dark">{post.category}</span>
          {post.publishedAt ? <PostDate value={post.publishedAt}/> : null}
        </div>
        <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight md:text-5xl">{post.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-gray-600">{post.summary}</p>
      </header>
      <Image src={post.image} alt={post.alt || post.title} unoptimized width={1400} height={788} loading="eager"
        className="my-8 h-auto max-h-[76vh] w-full rounded-2xl bg-gray-50 object-contain" />
      <div className="mx-auto max-w-3xl text-lg leading-relaxed text-gray-700">
        <SponsoredItems slot="blog">
          {sections.map((body, index) => <ArticleText key={index} body={body} />)}
        </SponsoredItems>
        <Link href={cta.href} className="mt-9 inline-block rounded-full bg-primary px-6 py-3 text-center text-base font-semibold text-white hover:bg-primary-dark">{cta.label}</Link>
      </div>
    </article>
  </main>;
}
