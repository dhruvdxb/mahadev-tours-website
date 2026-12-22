import FaqList from "@/components/FaqList";
import JsonLd from "@/components/JsonLd";
import { faqs } from "@/lib/faqs";
import { pageSeo } from "@/lib/seo";
import Link from "next/link";
export const metadata=pageSeo("/faq","Frequently asked questions","Answers about tour bookings, advance payments, pickup points, cancellations and private vehicle hire in Surat.");
export default function FAQ(){return <main className="min-h-screen bg-white pt-32 pb-24"><div className="page-wrap"><header className="page-intro"><p className="page-kicker">Before you travel</p><h1>Frequently asked questions</h1><p>Everything to check before planning your next journey.</p></header><JsonLd data={{"@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(x=>({"@type":"Question",name:x.question,acceptedAnswer:{"@type":"Answer",text:x.answer}}))}}/><div className="grid gap-8 lg:grid-cols-[2fr_1fr]"><FaqList/><aside className="h-fit rounded-[20px] bg-[#063f40] p-7 text-white"><h2>Still have questions?</h2><p className="mt-3">Our team can help you plan your trip.</p><Link href="/contact" className="mt-5 inline-block rounded-full bg-white px-5 py-3 font-semibold text-primary-dark">Contact us</Link></aside></div></div></main>}
