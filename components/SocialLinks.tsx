import { networks, type Links } from "@/lib/site-links";
import WhatsAppIcon from "./WhatsAppIcon";

const brands={
 facebook:<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12a12 12 0 1 0-13.875 11.854v-8.385H7.078V12h3.047V9.356c0-3.007 1.792-4.669 4.533-4.669 1.313 0 2.686.235 2.686.235v2.953H15.83c-1.49 0-1.955.925-1.955 1.874V12h3.328l-.532 3.469h-2.796v8.385A12 12 0 0 0 24 12"/></svg>,
 instagram:<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.65"/><circle cx="18" cy="6" r="1.3" fill="currentColor" stroke="none"/></svg>,
 whatsapp:<WhatsAppIcon size={20}/>,
 youtube:<svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6v-7.2l6.25 3.6Z"/></svg>
};
const labels={facebook:"Facebook",instagram:"Instagram",whatsapp:"WhatsApp",youtube:"YouTube"};
export default function SocialLinks({links}:{links:Links}){
  return <div className="mt-2 flex flex-wrap gap-3">
    {networks.map(key=>links[key]?<a key={key} href={links[key]} target="_blank" rel="noopener noreferrer" aria-label={labels[key]}
      className="grid size-11 place-items-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-brand focus-visible:outline-2">
      {brands[key]}
    </a>:null)}
  </div>;
}
