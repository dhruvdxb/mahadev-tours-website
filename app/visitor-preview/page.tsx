import { notFound } from "next/navigation";
import { getTours } from "@/lib/get-tours";
import VisitorPanel from "@/components/VisitorPanel";

export const metadata = { title: "Visitor report preview", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function VisitorPreview() {
  if (process.env.NEXT_PUBLIC_VISITOR_DEMO !== "1") notFound();
  const {packages} = await getTours();
  return <VisitorPanel preview tours={packages.map(({id,title})=>({id,title}))}/>;
}
