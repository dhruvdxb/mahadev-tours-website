"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";
import FloatingContact from "./FloatingContact";

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  // The home page owns its overlay navigation, saved tours and contact actions.
  if (usePathname() === "/") return children;
  return (
    <>
      <Navbar />
      <div className="min-h-screen">{children}</div>
      <Footer />
      <FloatingWhatsApp />
      <FloatingContact />
    </>
  );
}
