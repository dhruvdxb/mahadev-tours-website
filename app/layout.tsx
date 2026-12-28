import { brand, siteUrl } from "@/lib/seo";
import { brandLogoSrc } from "@/lib/brand";
import JsonLd from "@/components/JsonLd";
import { googleMapsProfile, office, primary } from "@/lib/contact";
import { getSponsors } from "@/lib/sponsor-feed";
import { SponsorProvider } from "@/components/SponsorBanner";
import { getSocial } from "@/lib/journal";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import SiteFrame from "@/components/SiteFrame";
import { shareMetadata } from "@/lib/share-metadata";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: brand,
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined },
  description: "Premium travel experiences and spiritual journeys across India.",
  ...shareMetadata(),
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [links, sponsors] = await Promise.all([getSocial(), getSponsors()]);
  return (
    <html
      lang="en"
      className="scroll-smooth light"
      style={{ colorScheme: "light" }}
      data-scroll-behavior="smooth"
    >
      <body className={`${inter.className} ${inter.variable} ${fraunces.variable}`}>
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "TravelAgency",
          "@id": siteUrl + "/#agency",
          name: brand,
          url: siteUrl + "/",
          logo: siteUrl + brandLogoSrc,
          image: siteUrl + "/share/somnath.jpg",
          telephone: primary.href.replace("tel:", ""),
          address: { "@type": "PostalAddress", ...office },
          hasMap: googleMapsProfile,
          sameAs: [links.facebook, links.instagram, links.youtube].filter(Boolean),
        }} />
        <SponsorProvider initial={sponsors}>
          <SiteFrame links={links}>{children}</SiteFrame>
        </SponsorProvider>
        <Analytics />
      </body>
    </html>
  );
}
