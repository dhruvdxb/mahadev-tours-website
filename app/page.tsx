import { Fraunces } from "next/font/google";
import { getGallery } from "@/lib/gallery";
import { getShowcase } from "@/lib/showcase";
import { getTours } from "@/lib/get-tours";
import Home from "@/components/Home";
import TripGallery from "@/components/TripGallery";
import VehicleRental from "@/components/VehicleRental";
import Services from "@/components/Services";
import StatsBanner from "@/components/StatsBanner";
import CTA from "@/components/CTA";
import s from "@/components/Home.module.css";

export const dynamic = "force-dynamic";

const fraunces = Fraunces({
  weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-fraunces",
});

export default async function HomePage() {
  const [catalogue, { vehicles, reviews }, gallery] = await Promise.all([
    getTours(), getShowcase(), getGallery(true),
  ]);
  return (
    <div className={`${fraunces.variable} ${s.home}`}>
      <Home catalogue={catalogue} reviews={reviews.filter(r => r.featured)}>
        <VehicleRental vehicles={vehicles.filter(v => v.featured)} />
        <TripGallery albums={gallery.albums} home />
        <Services />
        <StatsBanner />
        <CTA />
      </Home>
    </div>
  );
}
