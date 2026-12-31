import { pageSeo } from "@/lib/seo";
import Posts from "@/components/Posts";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<{ page?: string | string[] }> };

async function pageNumber({ searchParams }: Props) {
  const value = (await searchParams).page;
  return typeof value === "string" && /^[1-9]\d{0,4}$/.test(value) ? Math.min(10000, Number(value)) : 1;
}

export async function generateMetadata(props: Props) {
  const page = await pageNumber(props);
  return pageSeo(
    page === 1 ? "/blog" : "/blog?page=" + page,
    "Travel guides from Surat" + (page === 1 ? "" : " · Page " + page),
    "Plan day trips and pilgrimages from Surat with practical advice on sightseeing, temple visits, tickets, pickup times and meals."
  );
}

export default async function Blog(props: Props) {
  return <main><Posts page={await pageNumber(props)} /></main>;
}
