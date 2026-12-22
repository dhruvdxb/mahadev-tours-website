import { pageSeo } from "@/lib/seo";
import { getShowcase } from "@/lib/showcase";
import Fleet from "./Fleet";

export const dynamic = "force-dynamic";

export default async function VehiclesPage() {
  const { vehicles, unavailable } = await getShowcase();
  return <Fleet fleet={vehicles} unavailable={unavailable} />;
}

export const metadata=pageSeo("/vehicles","Private vehicle hire in Surat","Explore vehicles and enquire about private transport for your group.");
