import { pageSeo } from "@/lib/seo";
import Reviews from "@/components/Reviews";
import { getShowcase } from "@/lib/showcase";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const { reviews, unavailable } = await getShowcase();
  return <Reviews reviews={reviews} unavailable={unavailable} />;
}

export const metadata=pageSeo("/reviews","Traveller reviews","Read experiences shared by Mahadev Tour & Travels customers.");
