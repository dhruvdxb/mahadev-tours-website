import { notFound } from "next/navigation";
import { getTours } from "@/lib/get-tours";
import PackageDetail from "./PackageDetail";

export const dynamic = "force-dynamic";

export default async function PackagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  const { packages, unavailable } = await getTours();
  if (unavailable) return (
    <main className="min-h-screen pt-40 px-6 text-center" role="status">
      <p>We couldn’t load this tour. Please try again in a moment.</p>
      <a className="inline-block mt-4 font-bold text-[#137573] hover:underline" href={`/packages/${id}`}>Try again</a>
    </main>
  );
  const pkg = packages.find(tour => String(tour.id) === id);
  if (!pkg) notFound();
  return <PackageDetail key={id} pkg={pkg} tourPackages={packages} />;
}
