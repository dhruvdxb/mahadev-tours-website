import { siteUrl } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { officeAddress, primary } from "@/lib/contact";
import { getSponsors } from "@/lib/sponsor-feed";
import { SponsorProvider } from "@/components/SponsorBanner";
import { getSocial } from "@/lib/journal";
import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import SiteFrame from "@/components/SiteFrame";
import { shareMetadata } from "@/lib/share-metadata";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Mahadev Tour & Travels",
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
        <JsonLd data={{"@context":"https://schema.org","@type":"TravelAgency","@id":siteUrl+"/#agency",name:"Mahadev Tour & Travels",url:siteUrl,telephone:primary.href.replace("tel:",""),address:{"@type":"PostalAddress",streetAddress:officeAddress,addressLocality:"Surat",addressRegion:"Gujarat",addressCountry:"IN"}}}/>
        <SponsorProvider initial={sponsors}>
          <SiteFrame links={links}>{children}</SiteFrame>
        </SponsorProvider>
      </body>
    </html>
  );
}
