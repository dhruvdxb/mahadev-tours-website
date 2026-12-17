import Reviews from "@/components/Reviews";
import { getShowcase } from "@/lib/showcase";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const { reviews, unavailable } = await getShowcase();
  return <Reviews reviews={reviews} unavailable={unavailable} />;
}
