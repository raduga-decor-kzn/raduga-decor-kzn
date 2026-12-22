import React, { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl, COMPANY_INFO } from '../data/catalog';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { href: '#details-scroll', label: 'Детали' },
  { href: '#studio-3d', label: '3D-макет' },
  { href: '#materials', label: 'Материалы' },
  { href: '#pricing', label: 'Цены' },
  { href: '#calculator', label: 'Расчёт' },
] as const;

export const Header: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        setScrollProgress(Math.min(1, Math.max(0, window.scrollY / max)));
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const quickWhatsAppUrl = buildWhatsAppUrl(
    'Здравствуйте! Пишу с сайта «Радуга Декор». Хочу подобрать материалы и уточнить расчёт.'
  );

  return (
    <header className="glass-nav sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Clean single-line brand lockup */}
        <a href="#top" className="shrink-0 whitespace-nowrap">
          <BrandLogo variant="dark" size="sm" />
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-7 text-sm font-medium text-[#5A5F66] md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-[#17191C]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={quickWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#1B7A4B] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#16653e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B7A4B]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#17191C] transition-colors hover:bg-black/6 md:hidden"
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Hairline GPU-only scroll progress indicator */}
      <div aria-hidden="true" className="h-[2px] w-full bg-transparent">
        <div
          className="h-full origin-left bg-[#17191C]/70 will-change-transform"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Compact mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-black/8 bg-[#F4F3EF]/96 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium text-[#17191C] transition-colors hover:bg-black/5"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 border-t border-black/8 pt-3 text-xs text-[#5A5F66]">
            <p>
              {COMPANY_INFO.city}, {COMPANY_INFO.address}
            </p>
            <a href={COMPANY_INFO.phonePrimaryHref} className="mt-1 inline-block font-mono text-[#17191C]">
              {COMPANY_INFO.phonePrimary}
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
