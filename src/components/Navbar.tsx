'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Images as ImagesIcon, ShieldCheck, Globe } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { ImagesModal } from './ImagesModal';

export function Navbar() {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [imagesOpen, setImagesOpen] = useState(false);

  const navLinks = [
    { href: '/', label: t.nav.home },
    { href: '/regions', label: t.nav.regions },
    { href: '/provinces', label: t.nav.provinces },
    { href: '/prefectures', label: t.nav.prefectures },
    { href: '/masjids', label: t.nav.masjids },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 zellige-pattern-bg text-[#faf7f2] border-b-2 border-[#b8862d]/60 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Brand */}
            <Link
              href="/"
              className="flex items-center gap-3 shrink-0 group focus-visible:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-[#b8862d]/20 border border-[#b8862d]/60 flex items-center justify-center">
                <svg
                  viewBox="0 0 32 32"
                  className="w-5 h-5 text-[#f3dfb0]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M16 3 L20 11 L28 16 L20 21 L16 29 L12 21 L4 16 L12 11 Z" />
                  <circle cx="16" cy="16" r="3" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-base sm:text-lg tracking-tight text-white leading-tight">
                  {t.siteTitle}
                </span>
                <span className="text-[11px] text-[#f3dfb0]/80 hidden sm:block leading-tight">
                  {locale === 'fr' ? 'Patrimoine des Mosquées' : 'تراث مساجد المملكة'}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Navigation principale">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(item.href)
                      ? 'bg-[#b8862d] text-[#072017] font-semibold'
                      : 'text-[#faf7f2]/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <button
                type="button"
                onClick={() => setImagesOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-[#faf7f2]/90 hover:bg-white/10 hover:text-white transition-colors"
              >
                <ImagesIcon className="w-4 h-4 text-[#d7ad5c]" />
                <span>{t.nav.images}</span>
              </button>
            </nav>

            {/* Actions: Language Toggle + Admin */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleLocale}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/20 border border-[#b8862d]/50 text-[#f3dfb0] transition-colors"
                aria-label="Changer la langue / تغيير اللغة"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{locale === 'fr' ? 'العربية' : 'Français'}</span>
              </button>

              <Link
                href="/admin"
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors border ${
                  pathname.startsWith('/admin')
                    ? 'bg-[#b8862d] text-[#072017] border-[#b8862d]'
                    : 'bg-[#072017]/50 hover:bg-[#072017]/80 text-[#faf7f2] border-white/15'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-[#d7ad5c]" />
                <span>{t.nav.admin}</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                aria-label="Menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#072c22] border-t border-[#b8862d]/30 px-4 py-3 space-y-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                  isActive(item.href)
                    ? 'bg-[#b8862d] text-[#072017] font-semibold'
                    : 'text-[#faf7f2] hover:bg-white/10'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setImagesOpen(true);
              }}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#faf7f2] hover:bg-white/10 text-start"
            >
              <ImagesIcon className="w-4 h-4 text-[#d7ad5c]" />
              <span>{t.nav.images}</span>
            </button>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#f3dfb0] hover:bg-white/10"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{t.nav.admin}</span>
            </Link>
          </div>
        )}
      </header>

      <ImagesModal isOpen={imagesOpen} onClose={() => setImagesOpen(false)} />
    </>
  );
}
