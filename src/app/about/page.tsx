import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  Database,
  ExternalLink,
  HeartHandshake,
  Mail,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { buildMetadataFromSeo, fetchPageSeo } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo('/about');
  return buildMetadataFromSeo(seo, {
    title: 'আমাদের সম্পর্কে (About Us)',
    description:
      'স্মার্ট কৃষি AI (Smart Krishi AI)-এর লক্ষ্য, যাচাইকৃত কৃষি তথ্যসূত্র (Open-Meteo, ISRIC SoilGrids, FAOSTAT, BARC, BRRI/BARI) এবং নির্মাতা Tanvir Ahmed সম্পর্কে জানুন।',
    canonical: '/about',
    keywords: ['স্মার্ট কৃষি AI', 'Smart Krishi AI', 'Tanvir Ahmed', 'বাংলাদেশ কৃষি তথ্য'],
  });
}

const CREATOR_STATS = [
  { label: 'অভিজ্ঞতা', value: '2+ Years Exp.' },
  { label: 'প্রোডাকশন প্রজেক্ট', value: '10+ Projects' },
  { label: 'কোড স্ট্যান্ডার্ড', value: '100% TypeScript Purity' },
  { label: 'সিস্টেম নির্ভরযোগ্যতা', value: '99.99% Uptime Focus' },
];

const CREATOR_STACK = [
  'NestJS',
  'Next.js 16',
  'React 19',
  'TypeScript',
  'Tailwind CSS & Shadcn/UI',
  'Redux Toolkit',
  'PostgreSQL',
  'MongoDB',
  'Docker',
  'Redis',
  'RabbitMQ',
  'GraphQL',
  'Zod',
  'Cloudinary',
];

const SOURCES = [
  { name: 'Open-Meteo & ERA5-Land', desc: 'লাইভ আবহাওয়া, ১০ দিনের পূর্বাভাস ও মাটির আর্দ্রতা' },
  { name: 'ISRIC SoilGrids v2.0', desc: '২৫০ মিটার গ্রিডের মাটির pH, নাইট্রোজেন ও জৈব কার্বন' },
  { name: 'FAOSTAT (Area Code 16)', desc: 'বাংলাদেশের সরকারি ঐতিহাসিক ফলন ও ৩ বছরের বাজারদর' },
  { name: 'BARC AEZ ও FRG-2024', desc: '৩০টি কৃষি পরিবেশ অঞ্চল ও সুষম সার সুপারিশ' },
  { name: 'BRRI, BARI, BINA ও DAE', desc: '৮০+ উন্নত ফসলের জাত, রোগবালাই ও IPM নির্দেশিকা' },
  { name: 'Bangladesh Geocode (BBS)', desc: '৮ বিভাগ, ৬৪ জেলা ও ৪৯৫টি উপজেলার GPS অবস্থান' },
];

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-5xl space-y-10 pb-8">
      {/* Hero Header */}
      <header className="relative overflow-hidden rounded-[var(--radius-hero)] bg-gradient-to-br from-[#072617] via-[#0c3e26] to-[#15803d] px-6 py-10 text-white shadow-[var(--shadow-elevated)] sm:px-10 sm:py-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-amber-200">
          <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
          আমাদের সম্পর্কে • About Smart Krishi AI
        </span>
        <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">
          বাংলাদেশের কৃষকের হাতে ১০০% যাচাইকৃত ও সহজ স্মার্ট কৃষি
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-emerald-50/95 sm:text-base">
          স্মার্ট কৃষি AI (Smart Krishi AI) একটি বাংলা-ফার্স্ট, ডাটা-স্বচ্ছ কৃষি সহায়তা প্ল্যাটফর্ম। আমাদের লক্ষ্য — কৃষক যেন জমি তৈরি থেকে শুরু করে ফসল নির্বাচন, সার হিসাব, রোগ নির্ণয়, আবহাওয়া সতর্কতা ও বাজারদর বিশ্লেষণের প্রতিটি সিদ্ধান্ত নির্ভরযোগ্য তথ্যের ভিত্তিতে নিতে পারেন।
        </p>
      </header>

      {/* Mission & Trust Pillars */}
      <section aria-labelledby="mission-heading" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <h2 id="mission-heading" className="sr-only">আমাদের মূল নীতি</h2>
        {[
          {
            icon: ShieldCheck,
            title: '১০০% ডাটা স্বচ্ছতা',
            desc: 'কোনো ভুয়া বা মনগড়া সংখ্যা নয় — প্রতিটি আবহাওয়া, মাটি, ফলন ও দামের সাথে তার আসল উৎস ও সীমাবদ্ধতা স্পষ্টভাবে উল্লেখ থাকে।',
          },
          {
            icon: HeartHandshake,
            title: 'সহজ বাংলা ও ভয়েস সহায়তা',
            desc: 'যারা পড়তে কম অভ্যস্ত, তারাও যেন ছবিসহ বৃদ্ধি ধাপ, রোগের লক্ষণ ও বাংলা ভয়েস বাটন শুনে সহজে বুঝতে পারেন।',
          },
          {
            icon: Award,
            title: 'বৈজ্ঞানিক ও নিরাপদ পরামর্শ',
            desc: 'সার ও বালাইনাশকের পরামর্শ BARC/DAE নির্দেশিকা অনুসরণ করে দেওয়া হয় এবং গুরুতর রোগে কৃষি কর্মকর্তার পরামর্শ নেওয়ার কথা বলা হয়।',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="krishi-card p-6 space-y-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-dark)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-extrabold text-[var(--ink)]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Verified Data Sources */}
      <section aria-labelledby="sources-heading" className="krishi-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="krishi-badge-soft">
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              তথ্যসূত্র
            </span>
            <h2 id="sources-heading" className="mt-2 text-2xl font-black text-[var(--ink)]">
              যে সকল নির্ভরযোগ্য উৎস থেকে তথ্য নেওয়া হয়
            </h2>
          </div>
          <Link
            href="/faq"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--brand)] hover:underline"
          >
            সাধারণ জিজ্ঞাসা দেখুন <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SOURCES.map((s) => (
            <div
              key={s.name}
              className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface-muted)] p-4"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-extrabold text-[var(--ink)]">{s.name}</h3>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Creator / Author E-E-A-T Card (Verified from tanvirahmed1.netlify.app) */}
      <section aria-labelledby="creator-heading" className="krishi-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <span className="krishi-badge-soft">
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              নির্মাতা ও ফুল-স্ট্যাক আর্কিটেক্ট
            </span>
            <h2 id="creator-heading" className="text-2xl font-black text-[var(--ink)]">
              Tanvir Ahmed — Senior Full-Stack Engineer (NestJS &amp; Next.js)
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
              ইভেন্ট-ড্রিভেন মাইক্রোসার্ভিস, ক্লিন আর্কিটেকচার (DDD ও Hexagonal Architecture), PostgreSQL/MongoDB সিস্টেম এবং দ্রুতগতির Next.js ওয়েব প্ল্যাটফর্ম নির্মাণে অভিজ্ঞ। বাংলাদেশের কৃষকদের জন্য প্রযুক্তি সহজ ও বাস্তবসম্মত করার লক্ষ্যে Smart Krishi AI তৈরি ও পরিচালনা করা হচ্ছে।
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href="https://tanvirahmed1.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--brand)] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--brand-dark)]"
            >
              পোর্টফোলিও দেখুন <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--brand)]"
            >
              যোগাযোগ করুন
            </Link>
          </div>
        </div>

        {/* Verified Portfolio Metrics */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CREATOR_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-3"
            >
              <p className="text-xs font-medium text-[var(--ink-muted)]">{stat.label}</p>
              <p className="mt-0.5 text-sm font-extrabold text-[var(--ink)]">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Core Technical Stack */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            মূল প্রযুক্তি ও আর্কিটেকচার স্ট্যাক
          </p>
          <div className="flex flex-wrap gap-2">
            {CREATOR_STACK.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--ink)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Direct Creator Contact Strip */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
            Mirpur 1, Dhaka, Bangladesh
          </span>
          <a
            href="tel:01786924911"
            className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)] hover:text-[var(--brand)]"
          >
            <PhoneCall className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
            01786924911
          </a>
          <a
            href="mailto:tanvirahmed1078@gmail.com"
            className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)] hover:text-[var(--brand)]"
          >
            <Mail className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
            tanvirahmed1078@gmail.com
          </a>
        </div>
      </section>
    </article>
  );
}
