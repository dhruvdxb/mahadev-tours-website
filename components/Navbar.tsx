'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Heart, Menu, Phone, X } from 'lucide-react';
import { primary, whatsapp } from '@/lib/contact';
import styles from './Navigation.module.css';
import BrandLogo from './BrandLogo';
import WhatsAppIcon from './WhatsAppIcon';
import QuoteBanner from './QuoteBanner';

const WHATSAPP_MESSAGE =
  'Hi, I would like to know more about Mahadev Tour & Travels packages.';
const WHATSAPP_HREF = `${whatsapp}?text=${encodeURIComponent(
  WHATSAPP_MESSAGE
)}`;

interface NavItem {
  name: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { name: 'Home', href: '/' },
  { name: 'Tour Packages', href: '/packages' },
  { name: 'Vehicles', href: '/vehicles' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Reviews', href: '/reviews' },
  { name: 'Blog', href: '/blog' },
  { name: 'Contact', href: '/contact' },
];

function currentLink(pathname: string, href: string) {
  if (pathname === href) return 'page';
  if (href !== '/' && pathname.startsWith(`${href}/`)) return 'location';
  return undefined;
}

type HomeActions = { savedCount: number; openSaved: () => void };

export default function Navbar({ home }: { home?: HomeActions }) {
  return (
    <>
      <QuoteBanner />
      <Navigation home={home} />
    </>
  );
}

function Navigation({ home }: { home?: HomeActions }) {
  const pathname = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const desktop = window.matchMedia('(min-width: 64rem)');
    const close = () => drawer.current?.close();
    desktop.addEventListener('change', close);
    window.addEventListener('popstate', close);
    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener('change', close);
      window.removeEventListener('popstate', close);
    };
  }, [menuOpen]);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link
          href="/"
          aria-label="Mahadev Tour & Travels — Home"
          className="shrink-0 justify-self-start rounded focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <BrandLogo className="w-[105px] sm:w-[136px]" />
        </Link>

        <nav aria-label="Primary" className={styles.nav}>
          {NAV_ITEMS.map(({ name, href }) => {
            const current = currentLink(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current}
                className="relative inline-flex h-12 items-center whitespace-nowrap rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {name}
              </Link>
            );
          })}
        </nav>

        <div className={styles.quick}>
          {home ? (
            <button type="button" className={styles.saved} onClick={home.openSaved} aria-haspopup="dialog"
              aria-label={`Saved tours, ${home.savedCount}`}>
              <Heart size={21} />
              {home.savedCount > 0 && <span>{home.savedCount}</span>}
            </button>
          ) : (
            <a
              href={primary.href}
              aria-label="Call Mahadev Tour & Travels"
              className={`${styles.phone} hidden focus-visible:outline-2 focus-visible:outline-offset-2 sm:flex`}
            >
              <Phone className="size-[18px]" aria-hidden="true" />
            </a>
          )}
          <a
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className={`${styles.contact} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
          >
            <WhatsAppIcon size={19} />
            <span>WhatsApp<span className="hidden sm:inline"> Us</span></span>
          </a>
          <button
            type="button"
            onClick={() => {
              drawer.current?.showModal();
              setMenuOpen(true);
            }}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="flex size-11 items-center justify-center rounded-full hover:bg-teal-50 focus-visible:outline-2 lg:hidden"
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={drawer}
        id="mobile-nav-drawer"
        aria-label="Mobile navigation"
        onClose={() => setMenuOpen(false)}
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[88%] max-w-[380px] bg-white p-0 text-foreground shadow-2xl backdrop:bg-black/40"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex h-20 shrink-0 items-center justify-between border-b border-teal-900/10 bg-white px-5 text-teal-950">
            <BrandLogo className="w-[125px]" />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => drawer.current?.close()}
              className="flex size-11 items-center justify-center rounded-full hover:bg-teal-50 focus-visible:outline-2"
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile primary" className="flex flex-col gap-1 p-5">
            {NAV_ITEMS.map(({ name, href }) => (
              <Link
                key={href}
                href={href}
                onNavigate={() => drawer.current?.close()}
                aria-current={currentLink(pathname, href)}
                className="flex items-center justify-between rounded-xl px-4 py-3.5 text-base font-medium hover:bg-muted focus-visible:outline-primary aria-[current]:bg-primary/10 aria-[current]:text-primary-dark"
              >
                {name}
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            ))}
            <Link href="/faq" onNavigate={() => drawer.current?.close()} className="flex items-center justify-between rounded-xl px-4 py-3.5 text-base font-medium hover:bg-muted">FAQs <ChevronRight className="size-4" /></Link>
          </nav>
          <div className="mt-auto flex flex-col gap-3 border-t border-border p-5">
            <a href={primary.href} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border px-2 text-center text-sm font-medium text-primary-dark">
              <Phone className="size-4 shrink-0" aria-hidden="true" />
              Call {primary.label}
            </a>
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white hover:bg-primary-dark"
            >
              <WhatsAppIcon size={19} />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
