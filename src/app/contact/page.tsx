import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink, Mail, MapPin, PhoneCall, ShieldAlert } from 'lucide-react';
import { buildMetadataFromSeo, fetchPageSeo } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo('/contact');
  return buildMetadataFromSeo(seo, {
    title: 'যোগাযোগ ও সহায়তা (Contact Us)',
    description:
      'স্মার্ট কৃষি AI টিমের সাথে যোগাযোগ করুন, বাজারদর বা ফসলের তথ্য সংশোধনের অনুরোধ পাঠান এবং জরুরি সরকারি কৃষি হেল্পলাইন (১৬১২৩ / ৩৩৩) জানুন।',
    canonical: '/contact',
    keywords: ['যোগাযোগ স্মার্ট কৃষি', 'কৃষি কল সেন্টার ১৬১২৩', 'Tanvir Ahmed'],
  });
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-8">
      <header className="space-y-2">
        <span className="krishi-badge-soft">যোগাযোগ ও সহায়তা</span>
        <h1 className="text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
          আমাদের সাথে যোগাযোগ করুন
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          নতুন ফসলের তথ্য যোগ করা, বাজারদর সংশোধন, কারিগরি সমস্যা বা যেকোনো পরামর্শের জন্য আমাদের সরাসরি ইমেইল করতে পারেন।
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Direct Contact Details */}
        <section aria-labelledby="direct-contact" className="krishi-card p-6 space-y-5">
          <h2 id="direct-contact" className="text-xl font-extrabold text-[var(--ink)]">
            সরাসরি যোগাযোগের মাধ্যম
          </h2>

          <ul className="space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-dark)]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold text-[var(--ink)]">অফিসিয়াল ইমেইল</p>
                <a
                  href="mailto:tanvirahmed1078@gmail.com"
                  className="font-semibold text-[var(--brand)] underline hover:text-[var(--brand-dark)]"
                >
                  tanvirahmed1078@gmail.com
                </a>
                <p className="text-xs text-[var(--ink-muted)]">সাধারণত ২৪–৪৮ ঘণ্টার মধ্যে উত্তর দেওয়া হয়।</p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <PhoneCall className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold text-[var(--ink)]">সরাসরি ফোন / WhatsApp</p>
                <a
                  href="tel:01786924911"
                  className="font-semibold text-[var(--brand)] underline hover:text-[var(--brand-dark)]"
                >
                  01786924911
                </a>
                <p className="text-xs text-[var(--ink-muted)]">কারিগরি সহায়তা ও প্রজেক্ট সংক্রান্ত যোগাযোগের জন্য।</p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <ExternalLink className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold text-[var(--ink)]">নির্মাতার ওয়েবসাইট</p>
                <a
                  href="https://tanvirahmed1.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--brand)] underline hover:text-[var(--brand-dark)]"
                >
                  tanvirahmed1.netlify.app
                </a>
                <p className="text-xs text-[var(--ink-muted)]">Tanvir Ahmed — Senior Full-Stack Engineer (NestJS &amp; Next.js)</p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold text-[var(--ink)]">ঠিকানা ও অবস্থান</p>
                <p className="font-medium text-[var(--ink)]">Mirpur 1, Dhaka, Bangladesh</p>
                <p className="text-xs text-[var(--ink-muted)]">অনলাইন ভিত্তিক কৃষি তথ্য সেবা — সারা বাংলাদেশ</p>
              </div>
            </li>
          </ul>
        </section>

        {/* Emergency Government Agricultural Helplines */}
        <section aria-labelledby="helpline-heading" className="krishi-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <PhoneCall className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
            <h2 id="helpline-heading" className="text-xl font-extrabold text-[var(--ink)]">
              জরুরি সরকারি কৃষি হেল্পলাইন
            </h2>
          </div>
          <p className="text-sm text-[var(--ink-muted)]">
            ফসলের জরুরি রোগ-বালাই বা সরাসরি কৃষি কর্মকর্তার পরামর্শের জন্য নিচের সরকারি নম্বরে কল করুন:
          </p>

          <div className="space-y-3">
            <div className="rounded-[var(--radius-control)] border border-[var(--status-profit-border)] bg-[var(--status-profit-bg)] p-4">
              <p className="text-xs font-bold text-[var(--status-profit)]">কৃষি কল সেন্টার (AIS)</p>
              <a href="tel:16123" className="mt-0.5 block text-2xl font-black text-[var(--ink)] tabular-nums">
                ১৬১২৩
              </a>
              <p className="text-xs text-[var(--ink-muted)]">সরকারি কৃষি বিশেষজ্ঞের সাথে সরাসরি কথা বলুন।</p>
            </div>

            <div className="rounded-[var(--radius-control)] border border-[var(--status-info-border)] bg-[var(--status-info-bg)] p-4">
              <p className="text-xs font-bold text-[var(--status-info)]">জাতীয় তথ্য ও কৃষি সেবা</p>
              <a href="tel:333" className="mt-0.5 block text-2xl font-black text-[var(--ink)] tabular-nums">
                ৩৩৩
              </a>
              <p className="text-xs text-[var(--ink-muted)]">২৪ ঘণ্টা জরুরি তথ্য ও সরকারি সেবা সহায়তা।</p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-[var(--radius-control)] bg-[var(--accent-amber-soft)] p-3 text-xs text-[var(--status-warning)]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              কোনো ফসলের রোগ গুরুতর হলে নিজে থেকে মাত্রাতিরিক্ত কীটনাশক ব্যবহার না করে নিকটস্থ উপ-সহকারী কৃষি কর্মকর্তার (SAAO) পরামর্শ নিন।
            </span>
          </div>
        </section>
      </div>

      {/* Quick Email Action Bar */}
      <section className="krishi-card-muted flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-extrabold text-[var(--ink)]">ডেটা সংশোধন বা পরামর্শ পাঠাতে চান?</h2>
          <p className="text-sm text-[var(--ink-muted)]">
            সরাসরি আপনার ইমেইল অ্যাপ থেকে আমাদের লিখুন অথবা সাধারণ জিজ্ঞাসা (FAQ) পেজ দেখুন।
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="mailto:tanvirahmed1078@gmail.com?subject=Smart%20Krishi%20AI%20-%20%E0%A6%AA%E0%A6%B0%E0%A6%BE%E0%A6%AE%E0%A6%B0%E0%A7%8D%E0%A6%B6%20%E0%A6%93%20%E0%A6%AF%E0%A7%8B%E0%A6%97%E0%A6%BE%E0%A6%AF%E0%A7%8B%E0%A6%97"
            className="inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-[var(--brand)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--brand-dark)]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            ইমেইল পাঠান
          </a>
          <Link
            href="/faq"
            className="inline-flex items-center rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--ink)] hover:border-[var(--brand)]"
          >
            FAQ দেখুন
          </Link>
        </div>
      </section>
    </div>
  );
}
