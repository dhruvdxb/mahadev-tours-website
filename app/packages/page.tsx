import { getTours } from "@/lib/get-tours";
import PackageList from "./PackageList";

export const dynamic = "force-dynamic";

export default async function PackagesPage() {
  const { packages, unavailable } = await getTours();
  return <PackageList tourPackages={packages} unavailable={unavailable} />;
}
