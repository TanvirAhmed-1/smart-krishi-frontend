'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Calculator,
  Camera,
  CheckCircle2,
  CloudSun,
  Database,
  Droplets,
  LayoutDashboard,
  LogIn,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sprout,
  TrendingUp,
  UserPlus,
  Wheat,
  Wind,
} from 'lucide-react';
import { formatBdt, formatBnNumber, formatSeasonsListBn } from '@/lib/api';
import { ReviewSlider } from '@/components/ReviewSlider';
import { useAppSelector } from '@/redux/hook';
import { useGetCropCategoriesQuery, useGetCropsQuery } from '@/redux/features/crops/cropsApi';
import { useGetWeatherQuery } from '@/redux/features/weather/weatherApi';

const QUICK_CROPS = [
  { slug: 'boro-rice', labelBn: 'বোরো ধান' },
  { slug: 'potato', labelBn: 'আলু' },
  { slug: 'onion', labelBn: 'পেঁয়াজ' },
  { slug: 'tomato', labelBn: 'টমেটো' },
  { slug: 'mustard', labelBn: 'সরিষা' },
];

function StatusPill({ label, status }: { label: string; status?: 'GOOD' | 'CAUTION' | 'WAIT' }) {
  const isGood = status === 'GOOD';
  const isWait = status === 'WAIT';
  const style = isGood
    ? 'bg-emerald-400/20 text-emerald-100 border-emerald-300/40'
    : isWait
      ? 'bg-red-400/20 text-red-100 border-red-300/40'
      : 'bg-amber-400/20 text-amber-100 border-amber-300/40';
  const Icon = isGood ? CheckCircle2 : AlertTriangle;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${style}`}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export default function HomePage() {
  const user = useAppSelector((state) => state.auth.user);
  const location = useAppSelector((state) => state.location);

  const { data: catEnv } = useGetCropCategoriesQuery();
  const { data: cropsEnv } = useGetCropsQuery();
  const { data: weatherEnv } = useGetWeatherQuery({
    upazilaId: location.upazilaId,
    lat: location.lat,
    lon: location.lon,
  });

  const categories = catEnv?.data ?? [];
  const crops = cropsEnv?.data ?? [];
  const w = weatherEnv?.data;
  const guide = w?.farmerTodayGuide;

  return (
    <div className="space-y-12 pb-6 sm:space-y-14">
      {/* 1. Full-Bleed Editorial Hero Section (No top gap under sticky Navbar) */}
      <section className="relative -mt-4 ml-[calc(50%-50vw)] w-screen overflow-hidden bg-[var(--forest-deep)] text-white shadow-[var(--shadow-elevated)] sm:-mt-6">
        {/* Background Field Photography */}
        <img
          src="/images/hero-bangladesh-farm.webp"
          alt="সূর্যোদয়ে বাংলাদেশের সবুজ ধানক্ষেত ও সবজির মাঠ"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Directional Scrim for Crisp Text Contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(7,38,23,0.92) 0%, rgba(7,38,23,0.78) 48%, rgba(7,38,23,0.38) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
          {/* Left Copy Column */}
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/30 bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-50 backdrop-blur-sm sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              <span className="sm:hidden">১০০% যাচাইকৃত কৃষি ডাটা</span>
              <span className="hidden sm:inline">১০০% যাচাইকৃত কৃষি ডাটা • Open-Meteo • FAOSTAT • BARC • BRRI/BARI</span>
            </div>

            <h1 className="text-[1.65rem] font-black leading-[1.25] tracking-tight sm:text-5xl sm:leading-[1.2]">
              সঠিক ফসল, সঠিক হিসাব —{' '}
              <span className="text-amber-300">কৃষকের হাতে</span> আধুনিক স্মার্ট কৃষি
            </h1>

            <p className="max-w-2xl text-[13.5px] leading-relaxed text-emerald-50/95 sm:text-base">
              আপনার উপজেলার লাইভ আবহাওয়া, মাটির গুণাগুণ, ছবিসহ ফসলের বৃদ্ধি ধাপ, ৩ বছরের আসল বাজারদর ও লাভ-ক্ষতির হিসাব এবং বাংলা ভয়েস AI — সবকিছু এক জায়গায়।
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              {user ? (
                <Link
                  href="/dashboard"
                  className="col-span-2 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[var(--radius-control)] bg-amber-400 px-5 py-2.5 text-sm font-black text-emerald-950 shadow-lg transition hover:bg-amber-300"
                >
                  <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">ড্যাশবোর্ড ({user.fullName})</span>
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-amber-400 px-4 py-2.5 text-sm font-black text-emerald-950 shadow-lg transition hover:bg-amber-300 sm:px-5"
                  >
                    <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>শুরু করুন</span>
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-white/35 bg-white/10 px-4 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>লগইন</span>
                  </Link>
                </>
              )}
              <Link
                href="/recommendations"
                className="col-span-2 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[var(--radius-control)] border border-emerald-200/40 bg-emerald-950/60 px-4 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-emerald-900/80"
              >
                <Sprout className="h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
                <span>কোন ফসল লাগাবেন?</span>
              </Link>
            </div>

            {/* Quick Crop Jump Pills (Hidden on very small screens to keep hero clean) */}
            <div className="hidden flex-wrap items-center gap-2 pt-2 text-xs sm:flex">
              <span className="font-semibold text-emerald-200">জনপ্রিয় ফসল:</span>
              {QUICK_CROPS.map((qc) => (
                <Link
                  key={qc.slug}
                  href={`/crops/${qc.slug}`}
                  className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-semibold text-white backdrop-blur-sm transition hover:border-amber-300 hover:bg-amber-400/20"
                >
                  {qc.labelBn}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Column: Live Weather + Today Field Action Glass Card */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="rounded-2xl border border-white/20 bg-emerald-950/65 p-5 shadow-2xl backdrop-blur-md sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                    <MapPin className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    আপনার এলাকার লাইভ আবহাওয়া
                  </span>
                  <p className="mt-1 text-lg font-extrabold text-white">{location.labelBn}</p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                  <CloudSun className="h-6 w-6" aria-hidden="true" />
                </span>
              </div>

              {w ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-5xl font-black tracking-tight tabular-nums text-white">
                        {formatBnNumber(Math.round(w.current.temperatureC))}°C
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-emerald-200">
                        {guide?.conditionBn || 'স্বাভাবিক আবহাওয়া'}
                      </p>
                    </div>
                    <div className="flex gap-3 text-right text-xs text-emerald-100">
                      <div>
                        <Droplets className="ml-auto h-4 w-4 text-sky-300" aria-hidden="true" />
                        <p className="mt-0.5 font-extrabold tabular-nums">
                          {formatBnNumber(w.current.humidityPercent)}%
                        </p>
                        <p className="text-[10px] text-emerald-200/80">আর্দ্রতা</p>
                      </div>
                      <div>
                        <Wind className="ml-auto h-4 w-4 text-emerald-300" aria-hidden="true" />
                        <p className="mt-0.5 font-extrabold tabular-nums">
                          {formatBnNumber(Math.round(w.current.windSpeedKmh))}
                        </p>
                        <p className="text-[10px] text-emerald-200/80">কিমি/ঘ</p>
                      </div>
                    </div>
                  </div>

                  {/* Today's Field Decisions */}
                  {guide && (
                    <div className="space-y-2 border-t border-white/15 pt-3.5">
                      <p className="text-[11px] font-bold text-emerald-200">আজ জমিতে কী করবেন?</p>
                      <div className="flex flex-wrap gap-1.5">
                        <StatusPill label={`স্প্রে: ${guide.canSpray.status === 'GOOD' ? 'উপযুক্ত' : guide.canSpray.status === 'WAIT' ? 'স্থগিত' : 'সতর্কতা'}`} status={guide.canSpray.status} />
                        <StatusPill label={`সেচ: ${guide.canIrrigate.status === 'GOOD' ? 'ভালো' : guide.canIrrigate.status === 'WAIT' ? 'বন্ধ' : 'প্রয়োজন'}`} status={guide.canIrrigate.status} />
                        <StatusPill label={`কাটা: ${guide.canHarvest.status === 'GOOD' ? 'উপযুক্ত' : guide.canHarvest.status === 'WAIT' ? 'পিছান' : 'সতর্কতা'}`} status={guide.canHarvest.status} />
                      </div>
                      <p className="rounded-xl bg-white/10 p-2.5 text-xs leading-relaxed text-emerald-50">
                        {guide.summaryTipBn}
                      </p>
                    </div>
                  )}

                  <Link
                    href="/weather"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-white/25"
                  >
                    ১০ দিনের পূর্বাভাস ও মাটির আর্দ্রতা দেখুন
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="mt-5 space-y-2.5 animate-pulse">
                  <div className="h-12 w-28 rounded-lg bg-white/15" />
                  <div className="h-10 w-full rounded-lg bg-white/10" />
                  <div className="h-9 w-full rounded-lg bg-white/15" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile-Dedicated Compact Live Weather Card */}
      <Link
        href="/weather"
        className="krishi-card flex items-center justify-between gap-3 bg-gradient-to-r from-[#0c3e26] to-[#15803d] p-4 text-white lg:hidden"
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-100">
            <MapPin className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span className="truncate">{location.labelBn}</span>
          </span>
          <p className="text-sm font-extrabold truncate">
            {guide?.conditionBn || 'লাইভ আবহাওয়া ও আজকের পরামর্শ'}
          </p>
          {guide && (
            <p className="text-[11px] text-emerald-100 truncate">
              স্প্রে: {guide.canSpray.status === 'GOOD' ? 'উপযুক্ত' : guide.canSpray.status === 'WAIT' ? 'স্থগিত' : 'সতর্কতা'} • সেচ: {guide.canIrrigate.status === 'GOOD' ? 'ভালো' : guide.canIrrigate.status === 'WAIT' ? 'বন্ধ' : 'প্রয়োজন'}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-right">
          <span className="text-3xl font-black tabular-nums">
            {w ? `${formatBnNumber(Math.round(w.current.temperatureC))}°` : '—'}
          </span>
          <CloudSun className="h-7 w-7 text-amber-300" aria-hidden="true" />
        </div>
      </Link>

      {/* 2. Key Metrics Trust Strip */}
      <section aria-label="প্ল্যাটফর্মের মূল পরিসংখ্যান" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          { value: `${formatBnNumber(crops.length || 51)}+`, label: 'যাচাইকৃত ফসল গাইড', sub: 'ছবি, সার ও ভয়েস নির্দেশিকা', icon: Wheat, tone: 'text-emerald-700 bg-emerald-50' },
          { value: '৮০+', label: 'উন্নত জাতের তুলনা', sub: 'BRRI, BARI, BINA ও BJRI', icon: Sprout, tone: 'text-teal-700 bg-teal-50' },
          { value: '৪৯৫', label: 'উপজেলা কভারেজ', sub: 'লাইভ আবহাওয়া ও AEZ জোন', icon: MapPin, tone: 'text-amber-700 bg-amber-50' },
          { value: '৩ বছর', label: 'FAOSTAT বাজারদর', sub: 'লাভ-ক্ষতি ও ব্রেক-ইভেন হিসাব', icon: TrendingUp, tone: 'text-sky-700 bg-sky-50' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="krishi-card flex items-start gap-3.5 p-4 sm:p-5">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-2xl font-black leading-none text-[var(--ink)] tabular-nums sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-extrabold text-[var(--ink)] sm:text-sm">{stat.label}</p>
                <p className="text-[11px] text-[var(--ink-muted)]">{stat.sub}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* 3. Bento Showcase: Core Smart Farming Tools */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="krishi-badge-soft">মূল সুবিধা</span>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
              চাষের প্রতিটি ধাপে স্মার্ট সহায়তা
            </h2>
          </div>
          <p className="max-w-md text-sm text-[var(--ink-muted)]">
            জমি তৈরি থেকে শুরু করে ফসল বিক্রি ও লাভের হিসাব — সব সিদ্ধান্ত নিন যাচাইকৃত তথ্যের ভিত্তিতে।
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {/* Featured Wide Card: 3-Year Price & Profit Calculator */}
          <Link
            href="/market-profit"
            className="krishi-card-hover group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border border-emerald-800/40 bg-gradient-to-br from-[#072617] via-[#0c3e26] to-[#15803d] p-6 text-white shadow-[var(--shadow-card)] md:col-span-3"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-amber-300/15 blur-2xl"
            />
            <div className="relative space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-sm">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" /> নতুন • FAOSTAT ভেরিফায়েড
              </span>
              <h3 className="text-xl font-black text-white sm:text-2xl">
                ৩ বছরের বাজারদর ও লাভ-ক্ষতি ক্যালকুলেটর
              </h3>
              <p className="max-w-md text-sm text-emerald-50/90">
                প্রতি মণ (৪০ কেজি) ও কেজি হিসাবে গত ৩ বছরের প্রকৃত দাম, সম্ভাব্য দামের রেঞ্জ এবং ব্রেক-ইভেন খরচ দেখুন।
              </p>
            </div>
            <span className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-300">
              হিসাব শুরু করুন <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </Link>

          {/* Weather & Field Guide Card */}
          <Link
            href="/weather"
            className="krishi-card krishi-card-hover group flex flex-col justify-between p-6 md:col-span-3"
          >
            <div className="space-y-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <CloudSun className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-black text-[var(--ink)] sm:text-xl">
                কৃষক-বান্ধব আবহাওয়া ও স্প্রে/সেচ গাইড
              </h3>
              <p className="text-sm text-[var(--ink-muted)]">
                আজ স্প্রে করবেন, সেচ দেবেন নাকি ফসল কাটবেন — ১০ দিনের পূর্বাভাস ও মাটির আর্দ্রতা দেখে সহজ সিদ্ধান্ত নিন।
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[var(--brand)]">
              আবহাওয়া দেখুন <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>

          {/* 3 Equal Bottom Cards */}
          <Link href="/ai-assistant" className="krishi-card krishi-card-hover group p-5 md:col-span-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Bot className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-base font-extrabold text-[var(--ink)]">বাংলা ভয়েস AI সহায়ক</h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
              লিখতে না পারলেও মুখে বলুন — বাংলায় শুনুন ও সহজ কৃষি সমাধান পান।
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--brand)]">
              কথা বলুন <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
            </span>
          </Link>

          <Link href="/diseases" className="krishi-card krishi-card-hover group p-5 md:col-span-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Camera className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-base font-extrabold text-[var(--ink)]">ছবি তুলে রোগ নির্ণয় (IPM)</h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
              আক্রান্ত পাতার ছবি দিন — সম্ভাব্য রোগ, লক্ষণ ও নিরাপদ প্রতিকার জানুন।
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--brand)]">
              ছবি আপলোড করুন <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
            </span>
          </Link>

          <Link href="/crops/boro-rice" className="krishi-card krishi-card-hover group p-5 md:col-span-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <RefreshCw className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-base font-extrabold text-[var(--ink)]">ফসল পর্যায়ক্রম ও সার হিসাব</h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
              রবি → খরিফ-১ → খরিফ-২ প্ল্যান এবং শতক/বিঘা/একরে সঠিক সারের মাত্রা।
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--brand)]">
              প্ল্যান দেখুন <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>

      {/* 4. All Crop Categories */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="krishi-badge-soft">ক্যাটাগরি অনুযায়ী খুঁজুন</span>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
              বাংলাদেশের সকল ফসলের ধরন
            </h2>
          </div>
          <Link
            href="/crops"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-4 py-2 text-xs font-extrabold text-[var(--brand-dark)] shadow-sm transition hover:border-[var(--brand)]"
          >
            সব {formatBnNumber(crops.length || 51)}টি ফসল দেখুন
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/crops?category=${cat.slug}`}
              className="krishi-card krishi-card-hover group flex items-center gap-3.5 p-3"
            >
              {cat.imageUrl && (
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-emerald-50">
                  <img
                    src={cat.imageUrl}
                    alt={cat.nameBn}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--ink-muted)]">
                    {cat.nameEn}
                  </span>
                  <span className="shrink-0 text-xs font-extrabold text-[var(--brand)] tabular-nums">
                    {formatBnNumber(cat.cropCount)}টি
                  </span>
                </div>
                <h3 className="mt-1 truncate text-base font-extrabold text-[var(--ink)] group-hover:text-[var(--brand)]">
                  {cat.nameBn}
                </h3>
                <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ink-muted)]">{cat.descriptionBn}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Featured Crops Grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="krishi-badge-soft">A–Z চাষাবাদ নির্দেশিকা</span>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
              জনপ্রিয় ফসল ও বাজারদর
            </h2>
          </div>
          <Link
            href="/crops"
            className="inline-flex items-center gap-1 text-sm font-extrabold text-[var(--brand)] hover:underline"
          >
            সার্চ ও ফিল্টার করুন <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {crops.slice(0, 8).map((crop) => (
            <Link
              key={crop.slug}
              href={`/crops/${crop.slug}`}
              className="krishi-card krishi-card-hover group flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-emerald-100">
                  {crop.imageUrl ? (
                    <img
                      src={crop.imageUrl}
                      alt={`${crop.nameBn} (${crop.nameEn})`}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-700 to-teal-600 text-lg font-extrabold text-white">
                      {crop.nameBn}
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-emerald-950 shadow-sm backdrop-blur-sm">
                    {crop.categoryBn}
                  </span>
                </div>

                <div className="p-4 pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-[var(--ink)] group-hover:text-[var(--brand)]">
                      {crop.nameBn}
                    </h3>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[var(--ink-subtle)] transition group-hover:text-[var(--brand)]" />
                  </div>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {crop.nameEn} • {formatSeasonsListBn(crop.seasons)}
                  </p>
                  {crop.diseases?.[0] && (
                    <p className="mt-2.5 truncate rounded-lg bg-[var(--accent-amber-soft)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--status-warning)]">
                      প্রধান রোগ: {crop.diseases[0].nameBn}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-muted)]/60 px-4 py-2.5 text-xs tabular-nums">
                <span className="font-semibold text-[var(--ink-muted)]">
                  ফলন: {formatBnNumber(crop.expectedYieldTonPerHa.min)}–{formatBnNumber(crop.expectedYieldTonPerHa.max)} টন/হেঃ
                </span>
                <span className="font-extrabold text-[var(--brand-dark)]">
                  {formatBdt(crop.referenceMarketPriceBdtPerKg.min)}–{formatBdt(crop.referenceMarketPriceBdtPerKg.max)}/কেজি
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Farmer Review Slider */}
      <ReviewSlider />

      {/* 7. Data Transparency & Final CTA Band */}
      <section className="overflow-hidden rounded-[var(--radius-hero)] bg-gradient-to-br from-[#072617] via-[#0c3e26] to-[#14532d] px-6 py-8 text-white shadow-[var(--shadow-elevated)] sm:px-10 sm:py-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              ১০০% স্বচ্ছ ও যাচাইকৃত তথ্যসূত্র
            </span>
            <h2 className="text-2xl font-black sm:text-3xl">
              কোনো অনুমান নয় — প্রতিটি তথ্যের পেছনে সরকারি ও আন্তর্জাতিক উৎস
            </h2>
            <p className="text-sm leading-relaxed text-emerald-100/90">
              Open-Meteo লাইভ আবহাওয়া, ISRIC SoilGrids মাটি মানচিত্র, FAOSTAT উৎপাদন ও বাজারদর, BARC AEZ জোন এবং BRRI/BARI গাইডলাইনের লাইভ যাচাই অবস্থা যেকোনো সময় দেখতে পারবেন।
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-white px-5 py-3 text-sm font-black text-emerald-950 shadow transition hover:bg-emerald-50"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              আমাদের সম্পর্কে ও তথ্যসূত্র
            </Link>
            <Link
              href="/market-profit"
              className="inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              লাভ হিসাব করুন
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
