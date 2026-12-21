import s from "./Home.module.css";

export default function StatsBanner() {
  return (
    <dl className={`${s.wrap} grid grid-cols-3 gap-2 border-b border-teal-900/15 py-10 text-center md:py-14`}>
      {[["1,100+", "Happy travellers"], ["100+", "Tours completed"], ["10+", "Years of experience"]].map(([value, label]) => (
        <div className="flex flex-col-reverse justify-end gap-1" key={label}>
          <dt className="text-xs text-slate-600 sm:text-base">{label}</dt>
          <dd className="text-2xl font-semibold tracking-tight text-teal-800 sm:text-4xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
