'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bot, CloudSun, Home, TrendingUp, Wheat } from 'lucide-react';

const MOBILE_TABS = [
  { href: '/', label: 'হোম', icon: Home },
  { href: '/crops', label: 'ফসল', icon: Wheat },
  { href: '/weather', label: 'আবহাওয়া', icon: CloudSun },
  { href: '/market-profit', label: 'বাজারদর', icon: TrendingUp },
  { href: '/ai-assistant', label: 'AI', icon: Bot },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  // Hide on admin panel where desktop workspace controls dominate
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <nav
      aria-label="মোবাইল দ্রুত নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,36,23,0.06)] xl:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.href === '/' ? pathname === '/' : pathname?.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-bold transition-colors ${
                  isActive
                    ? 'text-[var(--brand)]'
                    : 'text-[var(--ink-muted)] active:text-[var(--brand)]'
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    isActive ? 'bg-[var(--brand-soft)] text-[var(--brand-dark)]' : ''
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
                </span>
                <span className="truncate leading-tight">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
