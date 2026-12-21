import {getSocial} from "@/lib/journal";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingContact from "@/components/FloatingContact";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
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
        <Navbar />

        {/* Your page content */}
        <div className="min-h-screen">
          {children}
        </div>

        <Footer links={await getSocial()} />

        {/* Floating WhatsApp Button */}
        <FloatingWhatsApp />
        <FloatingContact />
      </body>
    </html>
  );
}
