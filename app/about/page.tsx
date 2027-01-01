import { SponsoredItems } from "@/components/SponsorBanner";
import Link from "next/link";
import Image from "next/image";
import { officeAddress, primary, whatsapp } from "@/lib/contact";
import { pageSeo } from "@/lib/seo";
export const metadata=pageSeo("/about","About us","Meet Mahadev Tour & Travels, a Surat-based travel agency offering pilgrimage tours, family trips and private vehicle hire.");
export default function About(){
 return <main className="min-h-screen bg-white pt-32 pb-24"><div className="page-wrap">
 <header className="page-intro"><p className="page-kicker">Our story</p><h1>Journeys worth remembering</h1><p className="text-lg text-muted-foreground">Mahadev Tour &amp; Travels · Surat, Gujarat</p></header>
<SponsoredItems slot="about">
 <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
 <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-muted"><Image src="/banners/somnath.webp" alt="Somnath temple on the Gujarat coast" fill sizes="(max-width:1023px) 90vw, 45vw" className="object-cover"/></div>
 <div><p className="page-kicker">Who we are</p><h2>Travel with a personal touch</h2><p className="mt-5 leading-relaxed text-muted-foreground">Based in Surat, Mahadev Tour &amp; Travels helps travellers plan spiritual journeys, family holidays, weekend trips and private vehicle hire. Our team can help you understand departure dates, pickup arrangements, fares and what is included before you book.</p><Link href="/packages" className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-semibold text-white">Explore our tours</Link></div></section>
 <section aria-labelledby="leadership-heading" className="my-14 rounded-[24px] border border-[#dfe7e6] bg-[#f2f7f6] p-6 sm:p-9 lg:p-12">
 <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
 <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[20px] border border-[#c99742]/40 bg-white">
 <Image src="/leadership/ajay-sweta-patel.jpg" alt="Ajay Patel and Sweta Patel together on a trip" width={585} height={1040} sizes="(max-width:1023px) 85vw, 420px" className="h-auto w-full"/>
 </div>
 <div><p className="page-kicker">The people behind your journey</p><h2 id="leadership-heading">Meet our leadership</h2><p className="mt-3 text-muted-foreground">Two leaders. One shared vision.</p>
 <div className="my-7 grid gap-5 border-y border-[#dfe7e6] py-6 sm:grid-cols-2"><div><h3 className="editorial-title">Ajay Patel</h3><p className="mt-1 text-sm font-semibold text-primary">Founder</p></div><div><h3 className="editorial-title">Sweta Patel</h3><p className="mt-1 text-sm font-semibold text-primary">Co-Founder</p></div></div>
 <p className="page-kicker">Our shared vision</p><p className="editorial-title">Creating meaningful, comfortable and memorable travel experiences across India.</p><p className="mt-4 leading-relaxed text-muted-foreground">From spiritual journeys to family holidays, our team is here to help you plan your next adventure with personal attention and clear travel information.</p><Link href="/contact" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-dark">Connect with our team</Link></div>
 </div></section>
 <section className="my-14"><p className="page-kicker">What we do</p><h2>Find your next journey</h2><div className="mt-6 grid gap-5 md:grid-cols-3">{[{title:"Spiritual journeys",body:"Explore pilgrimage destinations and temple circuits.",href:"/packages"},{title:"Family and group trips",body:"Find scheduled tours and discuss your group requirements.",href:"/packages"},{title:"Private vehicle hire",body:"Ask our team about vehicles for your route and group size.",href:"/vehicles"}].map(x=><Link key={x.title} href={x.href} className="editorial-card border bg-muted p-6"><h3 className="editorial-title">{x.title}</h3><p className="mt-3 text-muted-foreground">{x.body}</p><span className="mt-4 inline-block font-semibold text-primary">Explore →</span></Link>)}</div></section>
 <section className="rounded-[20px] bg-[#063f40] p-7 text-white md:p-12"><h2>Meet our team in Surat</h2><address className="mt-4 max-w-xl not-italic">{officeAddress}</address><div className="mt-6 flex flex-wrap gap-4"><a href={primary.href} className="rounded-full bg-white px-5 py-3 font-semibold text-primary-dark">{primary.label}</a><a href={whatsapp} className="rounded-full border border-white/50 px-5 py-3">WhatsApp us</a><Link href="/reviews" className="rounded-full border border-white/50 px-5 py-3">Traveller reviews</Link></div></section>
</SponsoredItems>
 </div></main>;
}
