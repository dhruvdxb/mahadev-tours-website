"use client";

import { usePathname } from "next/navigation";
import type { Links } from "@/lib/site-links";
import Navbar from "./Navbar";
import { SponsorLayout } from "./SponsorBanner";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";
import FloatingContact from "./FloatingContact";

export default function SiteFrame({ children, links }: { children: React.ReactNode; links: Links }) {
  // The home page owns its overlay navigation, saved tours and contact actions.
  const pathname = usePathname();
  if (pathname === "/") return children;
  return (
    <>
      <Navbar />
      <div className={pathname.startsWith("/admin") ? "min-h-screen" : "min-h-screen site-typography"}>
        <SponsorLayout>{children}</SponsorLayout>
      </div>
      <Footer links={links} />
      <FloatingWhatsApp />
      <FloatingContact />
    </>
  );
}
