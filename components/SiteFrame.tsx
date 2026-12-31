"use client";

import { useEffect, useRef } from "react";
import { recordVisit } from "@/lib/visit-tracker.mjs";
import { primary, secondary } from "@/lib/contact";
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
  const current = useRef<string | null>(null);
  useEffect(() => {
    const preview = process.env.NEXT_PUBLIC_VISITOR_DEMO === "1";
    function visit() {
      if (current.current === pathname) return;
      current.current = pathname;
      recordVisit(window, pathname, "view", preview);
    }
    if ("prerendering" in document && document.prerendering) {
      document.addEventListener("prerenderingchange", visit, { once: true });
    } else visit();
    function restored(e: PageTransitionEvent) {
      if (e.persisted) recordVisit(window, pathname, "view", preview);
    }
    function action(e: MouseEvent) {
      const link = e.target instanceof Element && e.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || e.defaultPrevented) return;
      if (link.protocol === "tel:" && [primary.href, secondary.href].includes(link.href)) {
        recordVisit(window, pathname, "phone_click", preview);
      } else if (link.origin + link.pathname === primary.whatsapp) {
        recordVisit(window, pathname, "whatsapp_click", preview);
      } else if (link.protocol === "blob:" && link.hasAttribute("data-itinerary-download")) {
        recordVisit(window, pathname, "itinerary_download", preview);
      }
    }
    const sent = () => recordVisit(window, pathname, "generate_lead", preview);
    document.addEventListener("click", action);
    document.addEventListener("mahadev:enquiry-sent", sent);
    window.addEventListener("pageshow", restored);
    return () => {
      document.removeEventListener("click", action);
      document.removeEventListener("prerenderingchange", visit);
      document.removeEventListener("mahadev:enquiry-sent", sent);
      window.removeEventListener("pageshow", restored);
    };
  }, [pathname]);
  if (pathname === "/" || pathname === "/visitor-preview") return children;
  return (
    <>
      <Navbar />
      <div className={pathname.startsWith("/admin") ? "min-h-screen" : "min-h-screen site-typography"}>
        <SponsorLayout>{children}</SponsorLayout>
      </div>
      <Footer links={links} />
      <div data-floating-contacts>
        <FloatingWhatsApp />
        <FloatingContact />
      </div>
    </>
  );
}
