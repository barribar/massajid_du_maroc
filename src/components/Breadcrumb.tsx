'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  const { t } = useLanguage();

  return (
    <nav
      aria-label="Fil d'Ariane"
      className="flex flex-wrap items-center gap-1.5 text-sm text-[#5a6662] mb-6 py-2 px-3.5 rounded-xl bg-white/80 border border-[#e5dfd3]"
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-[#0b4f3e] hover:text-[#b8862d] font-medium transition-colors"
      >
        <Home className="w-3.5 h-3.5" />
        <span>{t.breadcrumbs.home}</span>
      </Link>
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="w-3.5 h-3.5 text-[#b8862d] rtl:rotate-180 shrink-0" />
          {item.href ? (
            <Link
              href={item.href}
              className="text-[#0b4f3e] hover:text-[#b8862d] font-medium transition-colors truncate max-w-[200px] sm:max-w-xs"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-[#1c2421] font-semibold truncate max-w-[220px] sm:max-w-md">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
