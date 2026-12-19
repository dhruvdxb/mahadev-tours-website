import { cache } from "react";
import { notFound } from "next/navigation";
import { getTours } from "@/lib/get-tours";
import { shareMetadata } from "@/lib/share-metadata";
import PackageDetail from "./PackageDetail";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

// Keep the preview and the page on the same published catalogue for this request.
const loadPackage = cache(async (id: string) => {
  if (!/^[1-9]\d*$/.test(id)) notFound();
  const { packages, unavailable } = await getTours();
  const pkg = packages.find(tour => String(tour.id) === id);
  if (!unavailable && !pkg) notFound();
  return { pkg, packages };
});

export async function generateMetadata({ params }: Props) {
  const { pkg } = await loadPackage((await params).id);
  return pkg ? shareMetadata(pkg) : {};
}

export default async function PackagePage({ params }: Props) {
  const { id } = await params;
  const { pkg, packages } = await loadPackage(id);
  if (!pkg) return (
    <main className="min-h-screen pt-40 px-6 text-center" role="status">
      <p>We couldn’t load this tour. Please try again in a moment.</p>
      <a className="inline-block mt-4 font-bold text-primary hover:underline" href={`/packages/${id}`}>Try again</a>
    </main>
  );
  return <PackageDetail key={id} pkg={pkg} tourPackages={packages} />;
}
