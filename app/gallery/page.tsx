import { pageSeo } from "@/lib/seo";
import TripGallery from "@/components/TripGallery";
import { getGallery } from "@/lib/gallery";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const gallery = await getGallery();
  return <TripGallery {...gallery} />;
}

export const metadata=pageSeo("/gallery","Travel photo gallery","Browse photos and videos from completed Mahadev Tour & Travels trips.");
