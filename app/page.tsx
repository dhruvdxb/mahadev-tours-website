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
  const { packages, featured } = await getTours();
  return (
    <>
      <Hero />
      <Packages tourPackages={packages} featured={featured} />
      <Services />
      <VehicleRental />
      {/* <Destinations /> */}
      <Reviews />
      <CTA />
      <StatsBanner/>
    </>
  );
}