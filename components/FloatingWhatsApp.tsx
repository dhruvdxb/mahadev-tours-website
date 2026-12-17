"use client";

import { whatsapp } from "@/lib/contact";
import WhatsAppIcon from "./WhatsAppIcon";
import { motion } from "framer-motion";
import Link from "next/link";

export default function FloatingWhatsApp() {
  const MESSAGE = encodeURIComponent("Hello Ajay Patel, I'm reaching out from your website.");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="fixed bottom-[88px] right-6 z-50"
    >
      <Link
        href={`${whatsapp}?text=${MESSAGE}`}
        target="_blank"
        className="flex items-center justify-center w-14 h-14 bg-[#075E54] text-white rounded-full shadow-lg hover:scale-110 hover:shadow-xl transition-all duration-300"
        aria-label="Contact on WhatsApp"
      >
        <WhatsAppIcon size={30} />
      </Link>
    </motion.div>
  );
}