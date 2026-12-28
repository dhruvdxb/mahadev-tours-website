import type { Fare } from "@/data/packages";

export default function FareOptions({ fares }: { fares: Fare[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2" aria-label="Fare options">
      {fares.map(({ label, price }, index) => (
        <div key={index} className="flex min-w-0 flex-col gap-1 rounded-xl border border-teal-900/10 bg-teal-50/60 p-2.5 text-center">
          <dt className="text-sm font-medium text-slate-700 [overflow-wrap:anywhere]">{label}</dt>
          <dd className="mt-auto text-xl font-bold tabular-nums text-primary-dark [overflow-wrap:anywhere]">
            ₹{price.toLocaleString("en-IN")}
          </dd>
        </div>
      ))}
    </dl>
  );
}
