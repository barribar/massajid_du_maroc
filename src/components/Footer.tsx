'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from './LanguageProvider';

export function Footer() {
  const { t, locale } = useLanguage();

  return (
    <footer className="mt-16 border-t border-[#b8862d]/30 bg-[#072c22] text-[#faf7f2]/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-start">
          <p className="font-semibold text-white">{t.siteTitle}</p>
          <p className="text-xs text-[#faf7f2]/70 mt-1">{t.siteSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5 text-xs">
          <Link href="/" className="hover:text-[#d7ad5c] transition-colors">
            {t.nav.home}
          </Link>
          <Link href="/regions" className="hover:text-[#d7ad5c] transition-colors">
            {t.nav.regions}
          </Link>
          <Link href="/provinces" className="hover:text-[#d7ad5c] transition-colors">
            {t.nav.provinces}
          </Link>
          <Link href="/prefectures" className="hover:text-[#d7ad5c] transition-colors">
            {t.nav.prefectures}
          </Link>
          <Link href="/masjids" className="hover:text-[#d7ad5c] transition-colors">
            {t.nav.masjids}
          </Link>
          <span className="text-[#d7ad5c]/70">
            {locale === 'fr' ? 'Maroc' : 'المملكة المغربية'}
          </span>
        </div>
      </div>
    </footer>
  );
}
