import { notFound } from "next/navigation";
import { dayGuides } from "@/lib/day-guides";
import { getTours } from "@/lib/get-tours";
import TravelArticle, { articleMetadata } from "@/components/TravelArticle";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

async function findGuide({ params }: Props) {
  const { slug } = await params;
  const guide = dayGuides.find(item => item.slug === slug);
  if (!guide) notFound();
  return guide;
}

export async function generateMetadata(props: Props) {
  const guide = await findGuide(props);
  return articleMetadata(guide, "/blog/guides/" + guide.slug);
}

export default async function GuidePage(props: Props) {
  const guide = await findGuide(props);
  const { packages } = await getTours();
  const tour = packages.find(item => guide.match.test(item.title));
  return <TravelArticle post={guide} path={"/blog/guides/" + guide.slug}
    cta={tour ? { href: "/packages/" + tour.id, label: "Check dates and fares for " + guide.route }
      : { href: "/contact", label: "Ask about the next " + guide.route + " trip" }} />;
}
