import { formatTime } from "@/lib/tour-feed";
import type { Departure, TourPackage } from "@/data/packages";
import { ArrowRight } from "lucide-react";

const day = new Intl.DateTimeFormat("en-GB", {timeZone:"UTC",day:"numeric",month:"short",year:"numeric"});
function calendar(value: string) {
  return <time dateTime={value}>{day.format(new Date(value + "T00:00:00Z"))}</time>;
}

function DatePair({ d }: { d: Departure }) {
  return <div className="travel-pair">
    <div><span>Departure</span>{calendar(d.date)}{d.time && <small>{formatTime(d.time)} IST</small>}</div>
    <ArrowRight size={15} aria-hidden="true" />
    <div><span>{d.estimated ? "Est. return" : "Return"}</span>{d.returnDate ? calendar(d.returnDate) : "Ask for date"}</div>
  </div>;
}

export default function TravelDates({pkg, expand = false}: {pkg: TourPackage; expand?: boolean}) {
  const [first, ...more] = pkg.departures ?? [];
  if (!first) return <div>{pkg.departureDates?.join(", ") || "Contact for dates"}</div>;
  return <div className="tour-dates">
    <DatePair d={first}/>
    {expand && more.length > 0 && <details>
      <summary>{more.length} more departure{more.length > 1 ? "s" : ""}</summary>
      {more.map(d => <DatePair key={d.date+d.time} d={d}/>)}
    </details>}
  </div>;
}
