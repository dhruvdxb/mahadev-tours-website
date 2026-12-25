import { pageSeo } from "@/lib/seo";
import { getGallery } from "@/lib/gallery";
import { getShowcase } from "@/lib/showcase";
import { getTours } from "@/lib/get-tours";
import { getSocial } from "@/lib/journal";
import Posts from "@/components/Posts";
import Home from "@/components/Home";
import TripGallery from "@/components/TripGallery";
import VehicleRental from "@/components/VehicleRental";
import Services from "@/components/Services";
import StatsBanner from "@/components/StatsBanner";
import CTA from "@/components/CTA";
import s from "@/components/Home.module.css";

export const metadata = pageSeo(
  "/",
  "Tour Packages & Vehicle Hire",
  "Plan pilgrimage tours, family holidays and weekend trips from Surat with Mahadev Tour & Travels. Compare tour dates and prices or hire a private vehicle."
);
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalogue, { vehicles, reviews }, gallery, links] = await Promise.all([
    getTours(), getShowcase(), getGallery(true), getSocial(),
  ]);
  return (
    <div className={s.home}>
      <Home links={links} catalogue={catalogue} reviews={reviews.filter(r => r.featured)}>
        <VehicleRental vehicles={vehicles.filter(v => v.featured)} />
        <TripGallery albums={gallery.albums} home />
        <Posts home />
        <Services />
        <StatsBanner />
        <CTA />
      </Home>
    </div>
  );
}
