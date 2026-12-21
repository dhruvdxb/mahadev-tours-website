import { getSocial } from "@/lib/journal";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SiteFrame from "@/components/SiteFrame";
import { shareMetadata } from "@/lib/share-metadata";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mahadev Tour & Travels",
  description: "Premium travel experiences and spiritual journeys across India.",
  ...shareMetadata(),
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="scroll-smooth light"
      style={{ colorScheme: "light" }}
      data-scroll-behavior="smooth"
    >
      <body className={inter.className}>
        <SiteFrame links={await getSocial()}>{children}</SiteFrame>
      </body>
    </html>
  );
}
