import { getShowcase } from "@/lib/showcase";
import Fleet from "./Fleet";

export const dynamic = "force-dynamic";

export default async function VehiclesPage() {
  const { vehicles, unavailable } = await getShowcase();
  return <Fleet fleet={vehicles} unavailable={unavailable} />;
}
