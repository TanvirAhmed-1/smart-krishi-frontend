import Link from 'next/link';
import { ExternalLink, Mail, PhoneCall, Sprout } from 'lucide-react';

const PLATFORM_LINKS = [
  { href: '/crops', label: 'সকল ফসল গাইড (৫১+)' },
  { href: '/varieties', label: 'জাত তুলনা (৮০+)' },
  { href: '/diseases', label: 'রোগবালাই ও IPM' },
  { href: '/recommendations', label: 'স্মার্ট ফসল সুপারিশ' },
  { href: '/weather', label: 'লাইভ কৃষি আবহাওয়া' },
  { href: '/market-profit', label: '৩ বছরের বাজারদর ও লাভ' },
  { href: '/ai-assistant', label: 'বাংলা ভয়েস AI সহায়ক' },
];

const INFO_LINKS = [
  { href: '/about', label: 'আমাদের সম্পর্কে' },
  { href: '/faq', label: 'সাধারণ জিজ্ঞাসা (FAQ)' },
  { href: '/contact', label: 'যোগাযোগ ও সহায়তা' },
  { href: '/privacy-policy', label: 'গোপনীয়তা নীতি' },
  { href: '/terms', label: 'ব্যবহারের শর্তাবলি' },
];

export function Footer() {
  return (
    <footer className="mt-8 border-t border-[var(--border)] bg-white pb-20 xl:mt-10 xl:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="col-span-2 space-y-2.5 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-800 to-teal-700 text-white shadow-sm">
                <Sprout className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block text-base font-extrabold leading-tight text-[var(--ink)]">
                  স্মার্ট কৃষি AI
                </span>
                <span className="block text-[11px] font-semibold text-[var(--brand)]">
                  Smart Krishi AI v2.0
                </span>
              </div>
            </Link>
            <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
              বাংলাদেশের কৃষকদের জন্য ১০০% ডাটা-স্বচ্ছ কৃষি সহায়তা প্ল্যাটফর্ম — সঠিক ফসল, সার, আবহাওয়া, রোগ নির্ণয় এবং লাভ-ক্ষতির হিসাব এক জায়গায়।
            </p>
          </div>

          {/* Platform Links */}
          <nav aria-label="প্ল্যাটফর্মের সেবা">
            <h2 className="text-sm font-extrabold text-[var(--ink)]">প্ল্যাটফর্মের সেবা</h2>
            <ul className="mt-3 space-y-2 text-xs">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[var(--ink-muted)] transition hover:text-[var(--brand)] hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Trust & SEO Info Links */}
          <nav aria-label="তথ্য ও নীতিমালা">
            <h2 className="text-sm font-extrabold text-[var(--ink)]">তথ্য ও নীতিমালা</h2>
            <ul className="mt-3 space-y-2 text-xs">
              {INFO_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[var(--ink-muted)] transition hover:text-[var(--brand)] hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Support & Creator */}
          <div className="col-span-2 space-y-2.5 lg:col-span-1">
            <h2 className="text-sm font-extrabold text-[var(--ink)]">সহায়তা ও যোগাযোগ</h2>
            <ul className="space-y-2 text-xs text-[var(--ink-muted)]">
              <li className="flex items-center gap-2">
                <PhoneCall className="h-3.5 w-3.5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <span>কৃষি কল সেন্টার: <a href="tel:16123" className="font-bold text-[var(--ink)] hover:underline">১৬১২৩</a></span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <a href="mailto:tanvirahmed1078@gmail.com" className="hover:text-[var(--brand)] hover:underline break-all">
                  tanvirahmed1078@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <a
                  href="https://tanvirahmed1.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--brand)] hover:underline"
                >
                  নির্মাতা: Tanvir Ahmed
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-7 border-t border-[var(--border)] pt-4 text-center text-[11.5px] text-[var(--ink-muted)] space-y-1">
          <p className="font-semibold text-[var(--ink)]">
            © ২০২৬ স্মার্ট কৃষি AI (Smart Krishi AI) • সর্বস্বত্ব সংরক্ষিত
          </p>
          <p className="hidden sm:block">
            Data Attribution: Open-Meteo (CC BY 4.0) • ISRIC SoilGrids v2.0 • FAOSTAT (QCL &amp; PP, Area Code 16) • BARC / BRRI / BARI / SRDI / DAE.
          </p>
        </div>
      </div>
    </footer>
  );
}
