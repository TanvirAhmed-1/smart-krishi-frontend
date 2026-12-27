'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Layers,
  RotateCcw,
  Search,
  ShieldAlert,
  Sprout,
  TrendingUp,
  Wheat,
} from 'lucide-react';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBdt, formatBnNumber, formatSeasonsListBn } from '@/lib/api';
import { useGetCropCategoriesQuery, useGetCropsQuery } from '@/redux/features/crops/cropsApi';

export default function CropsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSeason, setSelectedSeason] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    if (cat) setSelectedCategory(cat);
    const season = params.get('season');
    if (season) setSelectedSeason(season);
  }, []);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set('category', slug);
    else url.searchParams.delete('category');
    window.history.replaceState({}, '', url.toString());
  };

  const handleResetFilters = () => {
    setSelectedCategory('');
    setSelectedSeason('');
    setSearch('');
    const url = new URL(window.location.href);
    url.searchParams.delete('category');
    url.searchParams.delete('season');
    window.history.replaceState({}, '', url.toString());
  };

  const { data: catEnv } = useGetCropCategoriesQuery();
  const { data: cropsEnv, isFetching } = useGetCropsQuery({
    category: selectedCategory || undefined,
    season: selectedSeason || undefined,
    search: search.trim() || undefined,
  });

  const categories = catEnv?.data ?? [];
  const crops = cropsEnv?.data ?? [];
  const activeCat = categories.find((c) => c.slug === selectedCategory);
  const hasFilters = Boolean(selectedCategory || selectedSeason || search.trim());

  return (
    <div className="space-y-6 pb-6 sm:space-y-7">
      {/* Category-Aware Editorial Hero Header */}
      <section className="relative overflow-hidden rounded-[var(--radius-hero)] bg-gradient-to-br from-[#072617] via-[#0c3e26] to-[#15803d] text-white shadow-[var(--shadow-elevated)]">
        {activeCat?.imageUrl && (
          <>
            <img
              src={activeCat.imageUrl}
              alt={activeCat.nameBn}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(100deg, rgba(7,38,23,0.94) 0%, rgba(7,38,23,0.78) 55%, rgba(7,38,23,0.5) 100%)',
              }}
            />
          </>
        )}

        <div className="relative z-10 flex flex-col gap-5 px-5 py-7 sm:flex-row sm:items-end sm:justify-between sm:px-9 sm:py-9">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-sm">
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {activeCat ? activeCat.nameEn : 'Complete Crop Directory'}
            </span>
            <h1 className="text-2xl font-black leading-tight tracking-tight sm:text-4xl">
              {activeCat ? activeCat.nameBn : 'বাংলাদেশের সকল ফসল ও চাষাবাদ গাইড'}
            </h1>
            <p className="text-xs leading-relaxed text-emerald-50/90 sm:text-sm">
              {activeCat?.descriptionBn ||
                'জাত, জমি তৈরি, ছবিসহ বৃদ্ধি ধাপ, সার ক্যালকুলেটর, রোগবালাই (IPM), ৩ বছরের বাজারদর ও লাভ-ক্ষতির হিসাব এক জায়গায়।'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-center backdrop-blur-sm">
              <p className="text-2xl font-black leading-none text-amber-300 tabular-nums sm:text-3xl">
                {formatBnNumber(crops.length)}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-emerald-100">টি ফসল</p>
            </div>
            <div className="hidden rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-center backdrop-blur-sm sm:block">
              <p className="text-2xl font-black leading-none text-white tabular-nums sm:text-3xl">
                {formatBnNumber(categories.length || 9)}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-emerald-100">টি ক্যাটাগরি</p>
            </div>
          </div>
        </div>
      </section>

      {/* Scrollable Category Pill Bar (single clean row on mobile, wrapped on desktop) */}
      <section aria-label="ফসলের ক্যাটাগরি">
        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => handleCategoryChange('')}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-extrabold transition ${
              selectedCategory === ''
                ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-sm'
                : 'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--brand)]'
            }`}
          >
            <Wheat className="h-3.5 w-3.5" aria-hidden="true" />
            <span>সব ক্যাটাগরি</span>
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-xs font-bold transition ${
                  active
                    ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-sm'
                    : 'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--brand)] hover:bg-[var(--surface-muted)]'
                }`}
              >
                {cat.imageUrl && (
                  <img
                    src={cat.imageUrl}
                    alt=""
                    className="h-7 w-7 rounded-full object-cover ring-1 ring-black/10"
                  />
                )}
                <span>{cat.nameBn}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[var(--surface-muted)] text-[var(--ink-muted)]'
                  }`}
                >
                  {formatBnNumber(cat.cropCount)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Clean Search & Season Filter Bar */}
      <search>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="krishi-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-6">
            <label htmlFor="crop-search" className="mb-1.5 block text-xs font-bold text-[var(--ink)]">
              ফসলের নাম দিয়ে খুঁজুন
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-subtle)]"
                aria-hidden="true"
              />
              <Input
                id="crop-search"
                type="search"
                placeholder="যেমন: ধান, আলু, পেঁয়াজ, Potato..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-3"
              />
            </div>
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="crop-season" className="mb-1.5 block text-xs font-bold text-[var(--ink)]">
              মৌসুম অনুযায়ী ফিল্টার
            </label>
            <SearchableSelect
              id="crop-season"
              value={selectedSeason}
              onChange={setSelectedSeason}
              placeholder="সব মৌসুম"
              searchPlaceholder="রবি, খরিফ..."
              ariaLabel="মৌসুম অনুযায়ী ফিল্টার"
              options={[
                { value: '', label: 'সব মৌসুম' },
                { value: 'Robi', label: 'রবি (Robi)' },
                { value: 'Kharif-1', label: 'খরিফ-১ (Kharif-1)' },
                { value: 'Kharif-2', label: 'খরিফ-২ (Kharif-2)' },
              ]}
            />
          </div>

          <div className="sm:col-span-2">
            {hasFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--brand)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                রিসেট
              </button>
            ) : (
              <div className="hidden rounded-[var(--radius-control)] bg-[var(--surface-muted)] px-3 py-2.5 text-center text-xs font-bold text-[var(--ink-muted)] sm:block tabular-nums">
                মোট {formatBnNumber(crops.length)}টি
              </div>
            )}
          </div>
        </form>
      </search>

      {/* Results Area */}
      {isFetching && crops.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="krishi-card h-80 animate-pulse bg-emerald-50/70" />
          ))}
        </div>
      ) : crops.length === 0 ? (
        <div className="krishi-card flex flex-col items-center gap-3 p-10 text-center">
          <Sprout className="h-10 w-10 text-[var(--ink-subtle)]" aria-hidden="true" />
          <p className="text-base font-extrabold text-[var(--ink)]">কোনো ফসল পাওয়া যায়নি</p>
          <p className="max-w-md text-xs text-[var(--ink-muted)]">
            অন্য ক্যাটাগরি, মৌসুম বা সহজ নাম লিখে আবার চেষ্টা করুন।
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)] px-4 py-2 text-xs font-bold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              সব ফসল দেখুন
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {crops.map((crop, idx) => (
            <article
              key={crop.slug}
              className="krishi-card krishi-card-hover group flex flex-col justify-between overflow-hidden"
            >
              <div>
                {/* Crisp Crop Photography */}
                <Link href={`/crops/${crop.slug}`} className="relative block aspect-[16/10] w-full overflow-hidden bg-emerald-100">
                  {crop.imageUrl ? (
                    <img
                      src={crop.imageUrl}
                      alt={`${crop.nameBn} (${crop.nameEn})`}
                      loading={idx < 6 ? 'eager' : 'lazy'}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-800 to-teal-700 text-2xl font-extrabold text-white">
                      {crop.nameBn}
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-950 shadow-sm">
                    {crop.categoryBn}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-emerald-950/85 px-2.5 py-0.5 text-[11px] font-bold text-emerald-50 backdrop-blur-sm">
                    {formatSeasonsListBn(crop.seasons)}
                  </span>
                  <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm tabular-nums">
                    <Clock className="h-3 w-3 text-amber-300" aria-hidden="true" />
                    {formatBnNumber(crop.durationDays.min)}–{formatBnNumber(crop.durationDays.max)} দিন
                  </span>
                </Link>

                {/* Clean Card Body */}
                <div className="p-4 sm:p-5 space-y-3">
                  <div>
                    <Link href={`/crops/${crop.slug}`} className="group/title">
                      <h2 className="text-xl font-black text-[var(--ink)] transition group-hover/title:text-[var(--brand)]">
                        {crop.nameBn}{' '}
                        <span className="text-sm font-semibold text-[var(--ink-subtle)]">
                          ({crop.nameEn})
                        </span>
                      </h2>
                    </Link>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {crop.descriptionBn}
                    </p>
                  </div>

                  {/* Compact 2-Column Highlight Metrics */}
                  <dl className="grid grid-cols-2 gap-2.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface-muted)]/65 p-3 text-xs tabular-nums">
                    <div>
                      <dt className="flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                        <Sprout className="h-3 w-3 text-[var(--brand)]" aria-hidden="true" />
                        সম্ভাব্য ফলন
                      </dt>
                      <dd className="mt-0.5 font-extrabold text-[var(--brand-dark)]">
                        {formatBnNumber(crop.expectedYieldTonPerHa.min)}–{formatBnNumber(crop.expectedYieldTonPerHa.max)} টন/হেঃ
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                        <TrendingUp className="h-3 w-3 text-[var(--accent-amber)]" aria-hidden="true" />
                        বাজারদর (রেঞ্জ)
                      </dt>
                      <dd className="mt-0.5 font-extrabold text-[var(--ink)]">
                        {formatBdt(crop.referenceMarketPriceBdtPerKg.min)}–{formatBdt(crop.referenceMarketPriceBdtPerKg.max)}/কেজি
                      </dd>
                    </div>
                  </dl>

                  {/* Single Scannable Primary Disease Chip */}
                  {crop.diseases?.[0] && (
                    <div className="flex items-center gap-2 rounded-lg bg-[var(--accent-amber-soft)]/80 px-3 py-2 text-[11.5px] font-semibold text-[var(--status-warning)]">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        প্রধান রোগ: {crop.diseases[0].nameBn}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Footer */}
              <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3 sm:px-5">
                <FavoriteButton cropSlug={crop.slug} />
                <div className="flex items-center gap-2">
                  <Link
                    href={`/varieties?crop=${crop.slug}`}
                    className="inline-flex min-h-[38px] items-center rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--brand)]"
                  >
                    জাত ({formatBnNumber(crop.varieties?.length || 0)})
                  </Link>
                  <Link
                    href={`/crops/${crop.slug}`}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-control)] bg-[var(--brand)] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[var(--brand-dark)]"
                  >
                    বিস্তারিত
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Honest Data Provenance Footer */}
      {cropsEnv?.provenance && <ProvenanceBanner provenance={cropsEnv.provenance} />}
    </div>
  );
}
