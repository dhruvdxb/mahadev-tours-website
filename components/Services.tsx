import { BedDouble, Briefcase, Bus, Landmark, Map, Users } from "lucide-react";
import s from "./Home.module.css";

const services = [
  { title: "Bus hire", icon: Bus, text: "Choose a sleeper, seater or minibus to suit your group." },
  { title: "Pilgrimages", icon: Landmark, text: "Plan temple visits and darshan along your route." },
  { title: "Family trips", icon: Users, text: "Explore waterfalls, hill stations and coastal towns together." },
  { title: "Hotel bookings", icon: BedDouble, text: "Arrange stays along the way for your family or group." },
  { title: "Corporate travel", icon: Briefcase, text: "Organise transport for team outings and events." },
  { title: "Custom itineraries", icon: Map, text: "Choose your dates, destinations and pickup point." },
];

export default function Services() {
  return (
    <section className="bg-[#f0f7f5] py-12 md:py-16" aria-label="Travel services">
      <div className={s.wrap}>
        <p className={s.eyebrow}>Our services</p>
        <h2>Plan a group trip</h2>
        <div className="mt-9 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(({ title, icon: Icon, text }) => (
            <div key={title} className="flex items-start gap-4">
              <Icon size={24} className="mt-0.5 shrink-0 text-teal-700" />
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-[15px] text-slate-600">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
