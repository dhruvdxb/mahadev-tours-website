import { Phone } from "lucide-react";
import { primary, whatsapp } from "@/lib/contact";
import WhatsAppIcon from "./WhatsAppIcon";
import s from "./Home.module.css";

export default function CTA() {
  return (
    <section className={`${s.wrap} flex flex-wrap items-center justify-between gap-6 py-12 md:py-16`}>
      <div>
        <p className={s.eyebrow}>24/7 support</p>
        <h2>Need help choosing a tour?</h2>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <a className="flex items-center gap-2 font-semibold text-teal-800" href={primary.href}>
          <Phone size={18} />Call us
        </a>
        <a href={whatsapp} className={s.action}><WhatsAppIcon size={20} />WhatsApp us</a>
      </div>
    </section>
  );
}
