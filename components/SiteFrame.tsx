"use client";

import { usePathname } from "next/navigation";
import type { Links } from "@/lib/site-links";
import Navbar from "./Navbar";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";
import FloatingContact from "./FloatingContact";

export default function SiteFrame({ children, links }: { children: React.ReactNode; links: Links }) {
  // The home page owns its overlay navigation, saved tours and contact actions.
  if (usePathname() === "/") return children;
  return (
    <>
      <Navbar />
      <div className="min-h-screen">{children}</div>
      <Footer links={links} />
      <FloatingWhatsApp />
      <FloatingContact />
    </>
  );
}
