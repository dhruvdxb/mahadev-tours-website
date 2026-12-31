import { brand, siteUrl } from "@/lib/seo";
import { brandLogoSrc } from "@/lib/brand";
import JsonLd from "@/components/JsonLd";
import { googleMapsProfile, office, primary, secondary } from "@/lib/contact";
import { getSponsors } from "@/lib/sponsor-feed";
import { SponsorProvider } from "@/components/SponsorBanner";
import { getSiteSettings } from "@/lib/journal";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { QuoteProvider } from "@/components/QuoteBanner";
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
  const [{links, quotes}, sponsors] = await Promise.all([getSiteSettings(), getSponsors()]);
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
        <SponsorProvider initial={sponsors}
          preview={process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "feat/sidebar-ads"}>
          <QuoteProvider quotes={quotes}>
            <SiteFrame links={links}>{children}</SiteFrame>
          </QuoteProvider>
        </SponsorProvider>
        <Analytics />
        {process.env.NODE_ENV === "production" && (
          <>
            <Script id="mahadev-ga4" strategy="afterInteractive">
              {`if (window.location.hostname === "www.mahadevtourandtravelssurat.in" || window.location.hostname === "mahadevtourandtravelssurat.in") {
                window.dataLayer = window.dataLayer || [];
                window.gtag = function(){window.dataLayer.push(arguments);};
                window.gtag('js', new Date());
                window.gtag('config', 'G-N44VG2W6XF');
                // Send only the action name. Never attach customer fields or link contents.
                function trackAction(name) {
                  try { window.gtag('event', name, {send_to: 'G-N44VG2W6XF'}); } catch {}
                }
                document.addEventListener('click', function(event) {
                  var link = event.target.closest && event.target.closest('a[href]');
                  if (!link || event.defaultPrevented) return;
                  if (link.protocol === 'tel:' && [${JSON.stringify(primary.href)}, ${JSON.stringify(secondary.href)}].includes(link.href)) {
                    trackAction('phone_click');
                  } else if (link.origin + link.pathname === ${JSON.stringify(primary.whatsapp)}) {
                    trackAction('whatsapp_click');
                  } else if (link.protocol === 'blob:' && link.hasAttribute('data-itinerary-download')) {
                    trackAction('itinerary_download');
                  }
                });
                document.addEventListener('mahadev:enquiry-sent', function() { trackAction('generate_lead'); });
                var script = document.createElement('script');
                script.async = true;
                script.src = 'https://www.googletagmanager.com/gtag/js?id=G-N44VG2W6XF';
                document.head.appendChild(script);
              }`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
