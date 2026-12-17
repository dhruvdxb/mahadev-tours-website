import { getShowcase } from "@/lib/showcase";
import Hero from "@/components/Hero";
import Packages from "@/components/Packages";
import Services from "@/components/Services";
import StatsBanner from "@/components/StatsBanner";
// import Destinations from "@/components/Destinations";
import Reviews from "@/components/Reviews";
import CTA from "@/components/CTA";
import VehicleRental from "@/components/VehicleRental";

import { getTours } from "@/lib/get-tours";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [{ packages, featured }, { vehicles, reviews }] = await Promise.all([getTours(), getShowcase()]);
  return (
    <>
      <Hero />
      <Packages tourPackages={packages} featured={featured} />
      <Services />
      <VehicleRental vehicles={vehicles.filter(v => v.featured)} />
      {/* <Destinations /> */}
      <Reviews reviews={reviews.filter(r => r.featured)} home />
      <CTA />
      <StatsBanner/>
    </>
  );
}
