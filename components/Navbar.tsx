'use client';

import { primary, whatsapp } from "@/lib/contact";
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import BrandLogo from './BrandLogo';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Menu, X, Phone, MessageSquare } from 'lucide-react';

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
  { name: 'Reviews', href: '/reviews' },
  { name: 'Contact', href: '/contact' },
];

const SCROLL_THRESHOLD = 40;
const HIDE_THRESHOLD = 120;

export default function Navbar() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  // Scroll behavior: floating navigation + hide-on-scroll-down / reveal-on-scroll-up
  useEffect(() => {
    const handleScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;

        setIsScrolled(currentScrollY > SCROLL_THRESHOLD);

        if (currentScrollY > lastScrollY.current && currentScrollY > HIDE_THRESHOLD) {
          setIsHidden(true);
        } else {
          setIsHidden(false);
        }

        lastScrollY.current = currentScrollY;
        ticking.current = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock background scroll while the drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  // Handle Escape and browser history while the drawer is open.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const closeMenu = () => setMobileMenuOpen(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', closeMenu);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', closeMenu);
    };
  }, [mobileMenuOpen]);

  const headerTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <motion.header
      className={`fixed left-0 right-0 z-50 flex justify-center transition-[top,background-color] duration-500 ${
        isScrolled ? 'top-4' : 'top-0 bg-background border-b border-border'
      }`}
      animate={{
        y: isHidden ? -120 : 0,
        opacity: isHidden ? 0 : 1,
      }}
      transition={headerTransition}
    >
      <div
        className={`max-w-[1280px] h-20 flex items-center justify-between bg-background transition-all duration-500 px-6 md:px-8 ${
          isScrolled
            ? 'w-[96%] rounded-2xl border border-border shadow-[0_10px_30px_rgba(0,0,0,0.08)]'
            : 'w-full'
        }`}
      >
        {/* ── LEFT: Logo ── */}
        <Link href="/" className="flex items-center group shrink-0 lg:w-[136px] xl:w-[220px]" aria-label="Mahadev Tour & Travels — Home">
          <BrandLogo
            className="w-[86px] sm:w-[100px] text-foreground origin-left transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* ── CENTER: Desktop navigation ── */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-muted"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative isolate px-4 xl:px-5 py-2 text-sm font-medium rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary focus-visible:ring-offset-background ${
                  isActive ? 'text-primary-dark' : 'text-foreground hover:text-primary'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute inset-0 rounded-full -z-10 bg-primary/10"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 380, damping: 30 }
                    }
                  />
                )}
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* ── RIGHT: CTAs ── */}
        <div className="hidden lg:flex items-center gap-3">
          <a
            href={primary.href}
            className="p-2.5 rounded-full transition-all duration-300 hover:scale-105 text-foreground hover:bg-muted border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary focus-visible:ring-offset-background"
            aria-label="Call Mahadev Tour & Travels"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-primary text-primary-foreground hover:bg-primary-dark transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary focus-visible:ring-offset-background"
            aria-label="Chat with us on WhatsApp"
          >
            <MessageSquare
              className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12 fill-background/20"
              aria-hidden="true"
            />
            <span>WhatsApp Us</span>
          </a>
        </div>

        {/* ── MOBILE: Hamburger trigger ── */}
        <button
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-full text-foreground hover:bg-muted transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary focus-visible:ring-offset-background"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* ── MOBILE: Slide-in drawer ── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm lg:hidden z-40"
              aria-hidden="true"
            />

            <motion.div
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', damping: 28, stiffness: 260 }
              }
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-[380px] bg-background border-l border-border/60 shadow-2xl z-50 flex flex-col justify-between p-6 sm:p-8 lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-border">
                  <BrandLogo className="w-[88px] text-foreground" />
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-full text-neutral-500 hover:text-neutral-900 hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav aria-label="Mobile primary" className="flex flex-col gap-2 pt-6">
                  {NAV_ITEMS.map((item, index) => {
                    const isActive = pathname === item.href;
                    return (
                      <motion.div
                        key={item.name}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: prefersReducedMotion ? 0 : index * 0.06 + 0.1,
                          duration: prefersReducedMotion ? 0 : undefined,
                        }}
                      >
                        <Link
                          href={item.href}
                          onNavigate={() => setMobileMenuOpen(false)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`flex items-center justify-between px-4 py-3.5 rounded-xl text-lg font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                            isActive
                              ? 'bg-primary/10 text-primary'
                              : 'text-neutral-700 hover:bg-muted hover:text-primary'
                          }`}
                        >
                          <span>{item.name}</span>
                          <span className="text-xs text-neutral-400" aria-hidden="true">
                            →
                          </span>
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: prefersReducedMotion ? 0 : 0.4 }}
                className="pt-6 border-t border-border flex flex-col gap-3"
              >
                <a
                  href={primary.href}
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl border border-border text-neutral-800 font-medium text-sm hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>Call {primary.label}</span>
                </a>

                <a
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <MessageSquare className="w-4 h-4 text-primary-foreground fill-primary-foreground/20" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
