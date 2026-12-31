import { notFound } from "next/navigation";
import { getArticle } from "@/lib/journal";
import TravelArticle, { articleMetadata } from "@/components/TravelArticle";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const post = await getArticle((await params).slug);
  if (!post) return { title: "Article unavailable", robots: { index: false } };
  return articleMetadata(post, "/blog/" + post.slug);
}

export default async function BlogDetail({ params }: Props) {
  const post = await getArticle((await params).slug);
  if (!post) notFound();
  return <TravelArticle post={post} path={"/blog/" + post.slug} />;
}
