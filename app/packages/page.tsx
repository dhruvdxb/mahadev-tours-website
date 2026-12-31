import { pageSeo } from "@/lib/seo";
import { getTours } from "@/lib/get-tours";
import { getShowcase } from "@/lib/showcase";
import { routeRatings } from "@/lib/package-order";
import PackageList from "./PackageList";

export const dynamic = "force-dynamic";

export default async function PackagesPage() {
  const [{ packages, unavailable }, { reviews }] = await Promise.all([getTours(), getShowcase()]);
  const ratings = routeRatings(packages, reviews);
  return <PackageList tourPackages={packages} ratings={ratings} unavailable={unavailable} />;
}

export const metadata=pageSeo("/packages","Tour packages from Surat","Browse published pilgrimage, family and weekend tour packages with dates, prices and itineraries.");
