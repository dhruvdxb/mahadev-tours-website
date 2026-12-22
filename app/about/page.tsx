import Link from "next/link";
import Image from "next/image";
import { officeAddress, primary, whatsapp } from "@/lib/contact";
import { pageSeo } from "@/lib/seo";
export const metadata=pageSeo("/about","About us","Meet Mahadev Tour & Travels, a Surat-based travel agency offering pilgrimage tours, family trips and private vehicle hire.");
export default function About(){
 return <main className="min-h-screen bg-white pt-32 pb-24"><div className="page-wrap">
 <header className="page-intro"><p className="page-kicker">Our story</p><h1>Journeys worth remembering</h1><p className="text-lg text-muted-foreground">Mahadev Tour &amp; Travels · Surat, Gujarat</p></header>
 <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
 <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-muted"><Image src="/banners/somnath.webp" alt="Somnath temple on the Gujarat coast" fill sizes="(max-width:1023px) 90vw, 45vw" className="object-cover"/></div>
 <div><p className="page-kicker">Who we are</p><h2>Travel with a personal touch</h2><p className="mt-5 leading-relaxed text-muted-foreground">Based in Surat, Mahadev Tour &amp; Travels helps travellers plan spiritual journeys, family holidays, weekend trips and private vehicle hire. Our team can help you understand departure dates, pickup arrangements, fares and what is included before you book.</p><Link href="/packages" className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-semibold text-white">Explore our tours</Link></div></section>
 <section aria-labelledby="leadership-heading" className="my-14 rounded-[24px] border border-[#dfe7e6] bg-[#f2f7f6] p-6 sm:p-9 lg:p-12">
 <header className="mx-auto mb-9 max-w-2xl text-center"><p className="page-kicker justify-center">The people behind your journey</p><h2 id="leadership-heading">Meet our leadership</h2><p className="mt-3 text-muted-foreground">Two leaders. One shared vision.</p></header>
 <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
 {["Founder","Co-Founder"].map(role=><article key={role} className="overflow-hidden rounded-[20px] border border-[#dfe7e6] bg-white p-5 sm:p-7">
 {/* Replace each decorative placeholder with the corresponding approved portrait. */}
 <div aria-hidden="true" className="relative mx-auto flex aspect-[4/5] w-full max-w-[280px] items-center justify-center overflow-hidden rounded-[16px] bg-[#075f59]">
 <div className="absolute inset-3 rounded-[10px] border border-[#ffcf80]/40"/>
 <svg viewBox="0 0 200 240" className="w-[65%] text-white/20" fill="currentColor"><circle cx="100" cy="76" r="43"/><path d="M20 224v-18a80 80 0 0 1 160 0v18z"/></svg>
 <span className="absolute bottom-6 text-[10px] font-medium uppercase tracking-[0.15em] text-[#ffcf80]">Mahadev Tour &amp; Travels</span></div>
 <div className="mt-5 text-center"><h3 className="editorial-title">{role}</h3><p className="mt-2 text-sm text-muted-foreground">Mahadev Tour &amp; Travels</p></div></article>)}
 </div>
 <div className="mx-auto mt-9 max-w-2xl text-center"><p className="page-kicker justify-center">Our shared vision</p><p className="editorial-title">Creating meaningful, comfortable and memorable travel experiences across India.</p><p className="mt-4 leading-relaxed text-muted-foreground">From spiritual journeys to family holidays, our team is here to help you plan your next adventure with personal attention and clear travel information.</p><Link href="/contact" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-dark">Connect with our team</Link></div>
 </section>
 <section className="my-14"><p className="page-kicker">What we do</p><h2>Find your next journey</h2><div className="mt-6 grid gap-5 md:grid-cols-3">{[{title:"Spiritual journeys",body:"Explore pilgrimage destinations and temple circuits.",href:"/packages"},{title:"Family and group trips",body:"Find scheduled tours and discuss your group requirements.",href:"/packages"},{title:"Private vehicle hire",body:"Ask our team about vehicles for your route and group size.",href:"/vehicles"}].map(x=><Link key={x.title} href={x.href} className="editorial-card border bg-muted p-6"><h3 className="editorial-title">{x.title}</h3><p className="mt-3 text-muted-foreground">{x.body}</p><span className="mt-4 inline-block font-semibold text-primary">Explore →</span></Link>)}</div></section>
 <section className="rounded-[20px] bg-[#063f40] p-7 text-white md:p-12"><h2>Meet our team in Surat</h2><address className="mt-4 max-w-xl not-italic">{officeAddress}</address><div className="mt-6 flex flex-wrap gap-4"><a href={primary.href} className="rounded-full bg-white px-5 py-3 font-semibold text-primary-dark">{primary.label}</a><a href={whatsapp} className="rounded-full border border-white/50 px-5 py-3">WhatsApp us</a><Link href="/reviews" className="rounded-full border border-white/50 px-5 py-3">Traveller reviews</Link></div></section>
 </div></main>;
}
