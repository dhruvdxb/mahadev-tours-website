import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { whatsapp } from "@/lib/contact";
import type { Vehicle } from "@/lib/showcase";
import { SponsoredItems } from "./SponsorBanner";
import s from "./Home.module.css";

export default function VehicleRental({ vehicles }: { vehicles: Vehicle[] }) {
  if (!vehicles.length) return null;
  return (
    <section className={`${s.wrap} py-12 md:py-16`}>
      <div className={s.headline}>
        <div>
          <p className={s.eyebrow}>Private hire</p>
          <h2>Our vehicles</h2>
        </div>
        <Link className={s.all} href="/vehicles">View all vehicles</Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:gap-6 lg:grid-cols-4">
        <SponsoredItems slot="home">
        {vehicles.map(vehicle => (
          <a key={vehicle.id} className="group"
            href={`${whatsapp}?text=${encodeURIComponent("Hello Ajay Patel, I want to enquire about renting the " + vehicle.name + ".")}`}>
            <div className="relative aspect-[1.5] overflow-hidden rounded-2xl bg-[#eff6f4]">
              <Image src={vehicle.image} alt="" fill unoptimized={vehicle.image.startsWith("https://")}
                sizes="(max-width:1023px) 45vw, 22vw" className="object-contain" />
            </div>
            <h3 className="mt-4 text-base font-semibold">{vehicle.name}</h3>
            {vehicle.capacity && <p className="text-sm text-slate-600">{vehicle.capacity}</p>}
            <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-teal-800 group-hover:underline">
              Enquire <ArrowUpRight size={16} />
            </span>
          </a>
        ))}
        </SponsoredItems>
      </div>
    </section>
  );
}
