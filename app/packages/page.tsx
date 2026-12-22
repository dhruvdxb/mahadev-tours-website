import { pageSeo } from "@/lib/seo";
import { getTours } from "@/lib/get-tours";
import PackageList from "./PackageList";

export const dynamic = "force-dynamic";

export default async function PackagesPage() {
  const { packages, unavailable } = await getTours();
  return <PackageList tourPackages={packages} unavailable={unavailable} />;
}

export const metadata=pageSeo("/packages","Tour packages from Surat","Browse published pilgrimage, family and weekend tour packages with dates, prices and itineraries.");
