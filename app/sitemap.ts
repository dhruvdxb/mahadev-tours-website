import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { dayGuides } from "@/lib/day-guides";
import { getTours } from "@/lib/get-tours";
import { getArticles } from "@/lib/journal";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { packages } = await getTours();
  const entries: MetadataRoute.Sitemap = [
    "/", "/about", "/packages", "/vehicles", "/gallery", "/reviews", "/blog",
    "/faq", "/contact", "/terms-and-conditions",
  ].map(path => ({ url: siteUrl + path }));
  for (const tour of packages) {
    const image = tour.image;
    const publicPhoto = image.startsWith("/api/tour-images/") || image.startsWith("/Images/");
    entries.push({
      url: siteUrl + "/packages/" + tour.id,
      ...(publicPhoto ? { images: [new URL(image, siteUrl).href.replaceAll("&", "%26")] } : {}),
    });
  }
  for (const guide of dayGuides) {
    entries.push({ url: siteUrl + "/blog/guides/" + guide.slug, images: [siteUrl + guide.image] });
  }
  for (let page = 1; page <= 100; page++) {
    const { posts, more, unavailable } = await getArticles(page);
    if (unavailable) break;
    for (const post of posts) {
      entries.push({ url: siteUrl + "/blog/" + post.slug, lastModified: new Date(post.updatedAt || post.publishedAt) });
    }
    if (!more) break;
  }
  return entries;
}
