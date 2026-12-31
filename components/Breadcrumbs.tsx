import Link from "next/link";
import { siteUrl } from "@/lib/seo";
import JsonLd from "./JsonLd";

export default function Breadcrumbs({ section, href, current }: {
  section: string; href: string; current: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-gray-600 print:hidden">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl + "/" },
          { "@type": "ListItem", position: 2, name: section, item: siteUrl + href },
          { "@type": "ListItem", position: 3, name: current },
        ],
      }} />
      <ol className="flex items-center gap-2">
        <li><Link href="/" className="font-semibold text-primary-dark hover:underline">Home</Link></li>
        <li className="shrink-0"><span className="mr-2" aria-hidden="true">/</span><Link href={href} className="font-semibold text-primary-dark hover:underline">{section}</Link></li>
        <li aria-current="page" className="truncate"><span className="mr-2" aria-hidden="true">/</span>{current}</li>
      </ol>
    </nav>
  );
}
