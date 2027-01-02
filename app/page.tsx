import { brand, pageSeo, siteUrl } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { getGallery } from "@/lib/gallery";
import { getShowcase } from "@/lib/showcase";
import { getTours } from "@/lib/get-tours";
import { getArticles, getSiteSettings } from "@/lib/journal";
import { PostList } from "@/components/Posts";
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
  const [catalogue, { vehicles, reviews }, gallery, {links}, journal] = await Promise.all([
    getTours(), getShowcase(), getGallery(true), getSiteSettings(), getArticles(1, true),
  ]);
  const featuredVehicles = vehicles.filter(v => v.featured);
  return (
    <div className={s.home}>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": siteUrl + "/#website",
        url: siteUrl + "/",
        name: brand,
        alternateName: "Mahadev Tour and Travels",
        publisher: { "@id": siteUrl + "/#agency" },
      }} />
      <Home links={links} catalogue={catalogue} reviews={reviews.filter(r => r.featured)} sections={{
        vehicles: featuredVehicles.length > 0 && <VehicleRental vehicles={featuredVehicles} />,
        gallery: gallery.albums.length > 0 && <TripGallery albums={gallery.albums} home />,
        blog: journal.posts.length > 0 && <PostList home articles={journal} />,
        services: <Services />,
        stats: <StatsBanner />,
      }}>
        <CTA />
      </Home>
    </div>
  );
}
