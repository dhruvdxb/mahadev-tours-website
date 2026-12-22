'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Heart, Menu, Phone, X } from 'lucide-react';
import { primary, whatsapp } from '@/lib/contact';
import styles from './Navigation.module.css';
import BrandLogo from './BrandLogo';
import WhatsAppIcon from './WhatsAppIcon';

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
  { name: 'About', href: '/about' },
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
  const header = useRef<HTMLElement>(null);
  const isHome = Boolean(home);
  useEffect(() => {
    if (!isHome) return;
    const update = () => header.current?.classList.toggle(styles.solid, window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [isHome]);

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
    <header ref={header} className={home ? styles.header : "fixed inset-x-0 top-0 z-50 bg-brand text-primary-foreground shadow-[0_3px_16px_rgba(7,51,50,0.14)]"}>
      <div className={home ? styles.bar : "mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[auto_1fr_auto] lg:gap-4 lg:px-8"}>
        <Link
          href="/"
          aria-label="Mahadev Tour & Travels — Home"
          className="shrink-0 justify-self-start rounded focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <BrandLogo className="w-[105px] sm:w-[136px]" />
        </Link>

        <nav aria-label="Primary" className={home ? styles.nav : "hidden items-center justify-center gap-3 lg:flex xl:gap-5"}>
          {NAV_ITEMS.map(({ name, href }) => {
            const current = currentLink(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current}
                className="group relative inline-flex h-12 items-center whitespace-nowrap rounded-sm text-[14px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {name}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0.5 left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-full transition-colors motion-reduce:transition-none ${
                    current ? 'bg-[#ffcf80]' : 'bg-transparent group-hover:bg-white/60'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className={home ? styles.quick : "flex items-center justify-end gap-2 lg:gap-3"}>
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
              className="hidden size-11 items-center justify-center rounded-full border border-white/35 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 sm:flex"
            >
              <Phone className="size-[18px]" aria-hidden="true" />
            </a>
          )}
          <a
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-4 text-sm font-semibold text-primary-dark hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:px-5"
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
            className="flex size-11 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-2 lg:hidden"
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
          <div className="flex h-20 shrink-0 items-center justify-between bg-brand px-5 text-white">
            <BrandLogo className="w-[125px]" />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => drawer.current?.close()}
              className="flex size-11 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-2"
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
