'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  Bug,
  Camera,
  ChevronDown,
  Loader2,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { VoiceReadButton } from '@/components/VoiceReadButton';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBnNumber } from '@/lib/api';
import { useAppSelector } from '@/redux/hook';
import { useAnalyzeDiseaseImageMutation } from '@/redux/features/ai/aiApi';
import { useGetCropCategoriesQuery, useGetCropsQuery } from '@/redux/features/crops/cropsApi';

const INITIAL_VISIBLE = 12;

export default function DiseasesClient() {
  const location = useAppSelector((state) => state.location);
  const { data: catEnv } = useGetCropCategoriesQuery();
  const { data: cropsEnv, isFetching } = useGetCropsQuery();
  const [analyzeDisease, { data: scanResult, isLoading: scanning, error: scanError }] = useAnalyzeDiseaseImageMutation();

  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCropSlug, setSelectedCropSlug] = useState('');
  const [scanCropSlug, setScanCropSlug] = useState('potato');
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const categories = catEnv?.data ?? [];
  const crops = cropsEnv?.data ?? [];

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await analyzeDisease({ file, cropSlug: scanCropSlug, upazilaId: location.upazilaId });
    e.target.value = '';
  };

  const filtered = useMemo(() => {
    return crops.filter((c) => {
      if (selectedCategory && c.categorySlug !== selectedCategory) return false;
      if (selectedCropSlug && c.slug !== selectedCropSlug) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchCrop =
          c.nameBn.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q);
        const matchDisease = (c.diseases || []).some(
          (d: any) =>
            d.nameBn?.toLowerCase().includes(q) ||
            d.symptomsBn?.toLowerCase().includes(q) ||
            d.ipmBn?.toLowerCase().includes(q),
        );
        return matchCrop || matchDisease;
      }
      return true;
    });
  }, [crops, selectedCategory, selectedCropSlug, search]);

  const hasFilters = Boolean(selectedCategory || selectedCropSlug || search.trim());
  const visibleCrops = hasFilters || showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE);

  const handleReset = () => {
    setSelectedCategory('');
    setSelectedCropSlug('');
    setSearch('');
    setShowAll(false);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Cohesive Forest + Harvest Amber Hero */}
      <section className="relative overflow-hidden rounded-[var(--radius-hero)] bg-gradient-to-br from-[#072617] via-[#0c3e26] to-[#15803d] px-5 py-8 text-white shadow-[var(--shadow-elevated)] sm:px-9 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-300/15 blur-3xl"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold text-amber-200 backdrop-blur-xs">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              রোগবালাই ও নিরাপদ দমন (IPM) • {formatBnNumber(crops.length || 51)}টি ফসল
            </span>
            <h1 className="text-2xl font-black leading-tight tracking-tight sm:text-4xl">
              কোন ফসলের কী রোগ হয়, লক্ষণ ও নিরাপদ প্রতিকার
            </h1>
            <p className="text-xs leading-relaxed text-emerald-50/90 sm:text-sm">
              আক্রান্ত পাতার ছবি তুলে AI দিয়ে প্রাথমিক পরীক্ষা করুন অথবা নিচে ফসল ও লক্ষণ খুঁজে ছবি ও ভয়েসসহ প্রতিকার দেখুন।
            </p>
          </div>
          <div className="shrink-0 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs self-start sm:self-auto">
            <p className="text-2xl font-black leading-none text-amber-300 tabular-nums">
              {formatBnNumber(filtered.length)}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-emerald-100">টি ফসলের তালিকা</p>
          </div>
        </div>
      </section>

      {/* AI Photo Disease Scan Panel */}
      <section className="krishi-card border-amber-200/80 bg-gradient-to-br from-white via-white to-amber-50/40 p-5 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-base font-black text-[var(--ink)] sm:text-lg">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              আক্রান্ত পাতার ছবি দিয়ে রোগ পরীক্ষা (AI Vision)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              ফসল বাছাই করে পাতার বা কাণ্ডের পরিষ্কার ছবি আপলোড করুন (সর্বোচ্চ ৫ মেগাবাইট)।
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="w-full sm:w-56">
              <SearchableSelect
                ariaLabel="পরীক্ষার ফসল"
                value={scanCropSlug}
                onChange={setScanCropSlug}
                placeholder="ফসল বাছাই..."
                searchPlaceholder="ধান, আলু..."
                options={crops.map((c) => ({
                  value: c.slug,
                  label: c.nameBn,
                  sublabel: c.nameEn,
                  imageUrl: c.imageUrl,
                }))}
              />
            </div>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--accent-amber)] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-amber-800 whitespace-nowrap">
              {scanning ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{scanning ? 'বিশ্লেষণ হচ্ছে...' : 'ছবি আপলোড করুন'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {scanError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-800">
            {(scanError as any)?.data?.message || 'ছবিটি বিশ্লেষণ করা যায়নি। অনুগ্রহ করে ৫ মেগাবাইটের কম পরিষ্কার JPG/PNG ছবি দিয়ে আবার চেষ্টা করুন।'}
          </div>
        )}

        {scanResult?.data && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-amber-200 bg-amber-50/75 p-4 md:grid-cols-4">
            <img
              src={scanResult.data.imageUrl}
              alt="আপলোডকৃত ফসলের ছবি"
              className="h-36 w-full rounded-xl border border-amber-200 object-cover"
            />
            <div className="md:col-span-3 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm font-extrabold text-amber-950">
                  {scanResult.data.cropNameBn} — প্রাথমিক বিশ্লেষণ
                </strong>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  {scanResult.data.mode}
                </span>
              </div>
              <p className="whitespace-pre-line leading-relaxed text-slate-800">
                {scanResult.data.analysisBn}
              </p>
              <p className="rounded-lg border border-red-200 bg-white/90 p-2.5 font-semibold text-red-900">
                {scanResult.data.disclaimerBn}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Scrollable Category Pills */}
      <section aria-label="ফসলের ক্যাটাগরি ফিল্টার">
        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
              selectedCategory === ''
                ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-xs'
                : 'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--brand)]'
            }`}
          >
            সব ধরন
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-xs'
                    : 'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--brand)]'
                }`}
              >
                {cat.nameBn}
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Crop Filter Bar */}
      <div className="krishi-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-5">
          <label htmlFor="dis-crop" className="mb-1.5 block text-xs font-bold text-[var(--ink)]">
            নির্দিষ্ট ফসল বাছাই করুন
          </label>
          <SearchableSelect
            id="dis-crop"
            value={selectedCropSlug}
            onChange={setSelectedCropSlug}
            placeholder={`সব ফসল (${formatBnNumber(crops.length)}টি)`}
            searchPlaceholder="ফসলের নাম লিখুন..."
            ariaLabel="নির্দিষ্ট ফসল বাছাই করুন"
            options={[
              { value: '', label: `সব ফসল (${formatBnNumber(crops.length)}টি)` },
              ...crops.map((c) => ({
                value: c.slug,
                label: `${c.nameBn} (${c.nameEn})`,
                sublabel: c.categoryBn,
                imageUrl: c.imageUrl,
              })),
            ]}
          />
        </div>

        <div className="sm:col-span-5">
          <label htmlFor="dis-search" className="mb-1.5 block text-xs font-bold text-[var(--ink)]">
            রোগ, পোকা বা লক্ষণ দিয়ে খুঁজুন
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              id="dis-search"
              type="search"
              placeholder="যেমন: মড়ক, ব্লাস্ট, ঢলে পড়া, জাব পোকা..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          {hasFilters ? (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 text-xs font-bold text-[var(--ink)] hover:border-[var(--brand)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              রিসেট
            </button>
          ) : (
            <div className="hidden h-11 items-center justify-center rounded-lg bg-[var(--surface-muted)] px-3 text-xs font-bold text-[var(--ink-muted)] sm:flex tabular-nums">
              {formatBnNumber(filtered.length)}টি ফসল
            </div>
          )}
        </div>
      </div>

      {/* Disease Cards Grid */}
      {isFetching && crops.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="krishi-card h-56 animate-pulse bg-emerald-50/70" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="krishi-card p-8 text-center space-y-2">
          <p className="text-base font-extrabold text-[var(--ink)]">কোনো রোগ বা ফসল পাওয়া যায়নি</p>
          <p className="text-xs text-[var(--ink-muted)]">অন্য ফসল বা সহজ শব্দ লিখে আবার খুঁজুন।</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {visibleCrops.map((crop) => {
              const voiceText = `${crop.nameBn}-এর রোগ ও প্রতিকার। ${(crop.diseases || [])
                .map((d: any) => `${d.nameBn}: লক্ষণ ${d.symptomsBn}। প্রতিকার ${d.ipmBn}।`)
                .join(' ')}`;

              return (
                <article
                  key={crop.slug}
                  className="krishi-card krishi-card-hover flex flex-col justify-between p-5"
                >
                  <div className="space-y-3.5">
                    {/* Crop Header */}
                    <div className="flex items-start gap-3.5">
                      {crop.imageUrl && (
                        <img
                          src={crop.imageUrl}
                          alt={crop.nameBn}
                          loading="lazy"
                          className="h-16 w-20 shrink-0 rounded-xl border border-[var(--border)] object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="krishi-badge-soft">{crop.categoryBn}</span>
                          <VoiceReadButton text={voiceText} />
                        </div>
                        <h2 className="mt-1.5 truncate text-lg font-black text-[var(--ink)]">
                          {crop.nameBn}{' '}
                          <span className="text-xs font-semibold text-[var(--ink-subtle)]">
                            ({crop.nameEn})
                          </span>
                        </h2>
                      </div>
                    </div>

                    {/* Disease List */}
                    <div className="space-y-2.5">
                      {(crop.diseases || []).map((d: any) => {
                        const isPest =
                          d.nameBn.includes('পোকা') ||
                          d.nameBn.includes('বিটল') ||
                          d.nameBn.includes('মাছি');
                        return (
                          <div
                            key={d.nameBn}
                            className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-[var(--accent-amber-soft)]/55 p-3 text-xs"
                          >
                            {d.imageUrl && (
                              <img
                                src={d.imageUrl}
                                alt={d.nameBn}
                                loading="lazy"
                                className="h-20 w-24 shrink-0 rounded-lg border border-amber-200 object-cover"
                              />
                            )}
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="flex items-center gap-1.5 font-extrabold text-amber-950">
                                {isPest ? (
                                  <Bug className="h-3.5 w-3.5 text-rose-700 shrink-0" aria-hidden="true" />
                                ) : (
                                  <ShieldAlert className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                                )}
                                <span className="truncate">{d.nameBn}</span>
                              </p>
                              <p className="text-[var(--ink-muted)]">
                                <strong className="text-[var(--ink)]">লক্ষণ:</strong> {d.symptomsBn}
                              </p>
                              <p className="font-semibold text-[var(--brand-dark)]">
                                <strong>প্রতিকার:</strong> {d.ipmBn}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs">
                    <Link
                      href={`/varieties?crop=${crop.slug}`}
                      className="font-bold text-[var(--brand)] hover:underline"
                    >
                      রোগ-প্রতিরোধী জাত →
                    </Link>
                    <Link
                      href={`/crops/${crop.slug}`}
                      className="font-bold text-[var(--accent-amber)] hover:underline"
                    >
                      সম্পূর্ণ চাষাবাদ গাইড →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Progressive Show-More Button (avoids 51-crop endless scroll wall) */}
          {!hasFilters && !showAll && filtered.length > INITIAL_VISIBLE && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--brand)] bg-white px-6 py-2.5 text-sm font-extrabold text-[var(--brand-dark)] shadow-xs transition hover:bg-[var(--brand)] hover:text-white"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                আরও {formatBnNumber(filtered.length - INITIAL_VISIBLE)}টি ফসলের রোগ দেখুন
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
