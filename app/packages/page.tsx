import { pageSeo } from "@/lib/seo";
import { getTours } from "@/lib/get-tours";
import PackageList from "./PackageList";

export const dynamic = "force-dynamic";

export default async function PackagesPage() {
  const { packages, unavailable } = await getTours();
  return <PackageList tourPackages={packages} unavailable={unavailable} />;
}

export const metadata=pageSeo("/packages","Tour packages from Surat","Compare bus tours from Surat for pilgrimages, weekend trips and family holidays. Check departure dates, pickup points, meal plans and seat fares.");
