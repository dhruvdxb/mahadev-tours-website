import { siteUrl, pageSeo } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { cache } from "react";
import { notFound } from "next/navigation";
import { getTours } from "@/lib/get-tours";
import { guideForTour } from "@/lib/day-guides";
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
  if (!pkg) return { robots: { index: false } };
  const pickup = pkg.pickup?.trim();
  const from = pickup && /\bsurat\b/i.test(pickup) && !/\bsurat\b/i.test(pkg.title) ? " from Surat" : "";
  const fare = pkg.price.startingFrom.toLocaleString("en-IN");
  const description = [pkg.duration, pkg.location, pkg.vehicle, "From ₹" + fare,
    pickup ? "Pickup at " + pickup : "", "See dates, inclusions and itinerary."].filter(Boolean).join(" · ");
  return {
    ...pageSeo("/packages/" + pkg.id, pkg.title + from, description),
    ...shareMetadata(pkg),
  };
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
  const guide = guideForTour(pkg);
  const url = siteUrl + "/packages/" + pkg.id;
  return <>
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "TouristTrip", name: pkg.title,
      description: pkg.description || `${pkg.duration} tour to ${pkg.location}`, url,
      provider: { "@id": siteUrl + "/#agency" }, touristType: pkg.categories,
      ...(pkg.pickup ? { tripOrigin: { "@type": "Place", name: pkg.pickup } } : {}),
      offers: { "@type": "Offer", price: pkg.price.startingFrom, priceCurrency: "INR", url },
    }} />
    <PackageDetail key={id} pkg={pkg} tourPackages={packages}
      guide={guide ? { href: "/blog/guides/" + guide.slug, label: "Read the " + guide.route + " day trip guide" } : undefined} />
  </>;
}
