import { notFound } from "next/navigation";
import { getTours } from "@/lib/get-tours";
import PackageDetail from "./PackageDetail";

export const dynamic = "force-dynamic";

export default async function PackagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  const { packages } = await getTours();
  const pkg = packages.find(tour => String(tour.id) === id);
  if (!pkg) notFound();
  return <PackageDetail key={id} pkg={pkg} tourPackages={packages} />;
}
