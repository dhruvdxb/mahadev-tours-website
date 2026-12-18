import TripGallery from "@/components/TripGallery";
import { getGallery } from "@/lib/gallery";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Our Gallery | Mahadev Tour & Travels",
  description: "Browse photos and video highlights from completed trips with Mahadev Tour & Travels.",
};

export default async function GalleryPage() {
  const gallery = await getGallery();
  return <TripGallery {...gallery} />;
}
