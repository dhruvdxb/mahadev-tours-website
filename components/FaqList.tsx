import { SponsoredItems } from "@/components/SponsorBanner";
import { faqs } from "@/lib/faqs";
import Link from "next/link";
export default function FaqList(){return <div className="grid gap-3"><SponsoredItems slot="faq">
{faqs.map(x=><details key={x.question} className="editorial-card group rounded-2xl border bg-white p-5"><summary className="cursor-pointer font-semibold text-primary-dark">{x.question}</summary><p className="mt-3 leading-relaxed text-muted-foreground">{x.answer}</p></details>)}</SponsoredItems>
<Link href="/terms-and-conditions" className="mt-3 font-semibold text-primary underline">Read full booking terms</Link></div>}
