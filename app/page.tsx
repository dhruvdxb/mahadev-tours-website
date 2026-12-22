import { pageSeo } from "@/lib/seo";
import FaqList from "@/components/FaqList";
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

export const metadata=pageSeo("/","Tour packages and vehicle hire in Surat","Explore pilgrimage tours, family trips and private vehicle hire with Mahadev Tour & Travels in Surat.");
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
        <section className={`${s.wrap} py-12 md:py-16`}><p className={s.eyebrow}>Before you travel</p><h2 className="mb-6">Frequently asked questions</h2><FaqList /></section>
        <CTA />
      </Home>
    </div>
  );
}
