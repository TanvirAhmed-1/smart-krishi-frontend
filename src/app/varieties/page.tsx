'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, Clock, Search, ShieldCheck, Sprout } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { VoiceReadButton } from '@/components/VoiceReadButton';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBnNumber } from '@/lib/api';
import { useGetCropsQuery } from '@/redux/features/crops/cropsApi';
import {
  useGetVarietiesQuery,
  useGetVarietyInsightsQuery,
} from '@/redux/features/varieties/varietiesApi';

function ResistanceBadge({ score }: { score: number }) {
  const stars = '★'.repeat(score) + '☆'.repeat(Math.max(0, 5 - score));
  const color =
    score >= 5
      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
      : score >= 4
        ? 'bg-teal-100 text-teal-900 border-teal-300'
        : 'bg-amber-100 text-amber-900 border-amber-300';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${color}`}>
      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
      {formatBnNumber(score)}/৫ ({stars})
    </span>
  );
}

export default function VarietiesPage() {
  const [selectedCrop, setSelectedCrop] = useState('potato');
  const [sort, setSort] = useState<'yield' | 'resistance' | 'duration'>('yield');
  const [minResistance, setMinResistance] = useState<number>(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cropParam = params.get('crop');
    if (cropParam) setSelectedCrop(cropParam);
  }, []);

  const { data: cropsEnv } = useGetCropsQuery();
  const { data: insightsEnv } = useGetVarietyInsightsQuery(selectedCrop || undefined);
  const { data: varietiesEnv, isFetching } = useGetVarietiesQuery({
    cropSlug: selectedCrop || undefined,
    sort,
    minResistance: minResistance || undefined,
    search: search.trim() || undefined,
  });

  const crops = cropsEnv?.data ?? [];
  const insights = insightsEnv?.data;
  const varieties = varietiesEnv?.data ?? [];
  const cropImageMap = new Map<string, string>();
  crops.forEach((c: any) => {
    if (c.slug && c.imageUrl) cropImageMap.set(c.slug, c.imageUrl);
  });

  const summaryVoice = insights?.highestYieldVariety
    ? `${insights.highestYieldVariety.cropNameBn}-এর মোট ${insights.totalVarieties}টি জাত রয়েছে। সর্বোচ্চ ফলনশীল জাত হলো ${insights.highestYieldVariety.nameBn}, প্রতি হেক্টরে ${insights.highestYieldVariety.yieldPotentialTonHa} টন। আর সর্বোচ্চ রোগ প্রতিরোধ ক্ষমতা সম্পন্ন জাত হলো ${insights.highestResistanceVariety?.nameBn}।`
    : '';

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-700 p-6 text-white shadow">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold">
              ফসলের জাত তুলনা ও রোগ প্রতিরোধ ক্ষমতা বিশ্লেষণ (MongoDB লাইভ)
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              কোন ফসলের কয়টি জাত, কোনটিতে ফলন বেশি ও কোনটির রোগ প্রতিরোধ ক্ষমতা বেশি
            </h1>
            <p className="mt-1 text-sm text-emerald-50">
              BARI, BRRI, BINA ও BJRI-এর যাচাইকৃত জাতসমূহের ফলন, জীবনকাল, জলবায়ু সহিষ্ণুতা এবং রোগ প্রতিরোধ ক্ষমতা পাশাপাশি তুলনা করুন।
            </p>
          </div>
          {summaryVoice && <VoiceReadButton text={summaryVoice} />}
        </div>
      </section>

      {/* Filter Controls */}
      <div className="krishi-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="v-crop" className="mb-1.5 block text-xs font-semibold text-slate-700">
            ফসল নির্বাচন করুন
          </label>
          <SearchableSelect
            id="v-crop"
            value={selectedCrop}
            onChange={setSelectedCrop}
            placeholder={`সব ফসলের জাত (${formatBnNumber(crops.length)}টি)`}
            searchPlaceholder="ধান, আলু, Potato..."
            ariaLabel="ফসল নির্বাচন করুন"
            options={[
              { value: '', label: `সব ফসলের জাত (${formatBnNumber(crops.length)}টি ফসল)` },
              ...crops.map((c) => ({
                value: c.slug,
                label: `${c.nameBn} (${c.nameEn})`,
                sublabel: c.categoryBn,
                imageUrl: c.imageUrl,
              })),
            ]}
          />
        </div>

        <div>
          <label htmlFor="v-sort" className="mb-1.5 block text-xs font-semibold text-slate-700">
            সাজানোর ক্রম (Sort By)
          </label>
          <SearchableSelect
            id="v-sort"
            value={sort}
            onChange={(val) => setSort(val as any)}
            placeholder="সাজানোর ক্রম..."
            searchPlaceholder="ফলন, রোগ, সময়..."
            ariaLabel="সাজানোর ক্রম"
            options={[
              { value: 'yield', label: 'সর্বোচ্চ ফলন আগে (High Yield)' },
              { value: 'resistance', label: 'সর্বোচ্চ রোগ প্রতিরোধ আগে' },
              { value: 'duration', label: 'সবচেয়ে কম সময় (Fastest)' },
            ]}
          />
        </div>

        <div>
          <label htmlFor="v-res" className="mb-1.5 block text-xs font-semibold text-slate-700">
            রোগ প্রতিরোধ ক্ষমতা ফিল্টার
          </label>
          <SearchableSelect
            id="v-res"
            value={String(minResistance)}
            onChange={(val) => setMinResistance(Number(val))}
            placeholder="সকল জাত"
            searchPlaceholder="প্রতিরোধী..."
            ariaLabel="রোগ প্রতিরোধ ক্ষমতা ফিল্টার"
            options={[
              { value: '0', label: 'সকল জাত' },
              { value: '4', label: 'উচ্চ প্রতিরোধী (৪/৫ বা বেশি)' },
              { value: '5', label: 'সর্বোচ্চ প্রতিরোধী (৫/৫)' },
            ]}
          />
        </div>

        <div>
          <label htmlFor="v-search" className="mb-1.5 block text-xs font-semibold text-slate-700">
            জাত বা রোগের নাম খুঁজুন
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <Input
              id="v-search"
              type="search"
              placeholder="যেমন: মড়ক, ব্লাস্ট, ডায়মন্ড..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3"
            />
          </div>
        </div>
      </div>

      {/* Top 4 Variety Insights */}
      {insights && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>মোট অনুমোদিত জাত</span>
              <Sprout className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-emerald-950">
              {formatBnNumber(insights.totalVarieties)}টি জাত
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {selectedCrop ? `${insights.highestYieldVariety?.cropNameBn || selectedCrop} ফসলের` : 'সব ফসলের মোট'}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-amber-900">
              <span>সর্বোচ্চ ফলনশীল জাত</span>
              <Award className="h-4 w-4 text-amber-700" aria-hidden="true" />
            </div>
            <p className="mt-2 text-lg font-extrabold text-amber-950">
              {insights.highestYieldVariety?.nameBn || '—'}
            </p>
            <p className="mt-1 text-xs font-bold text-amber-900">
              সম্ভাব্য ফলন: {formatBnNumber(insights.highestYieldVariety?.yieldPotentialTonHa)} টন/হেক্টর
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-300 bg-emerald-50/80 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
              <span>সর্বোচ্চ রোগ প্রতিরোধী জাত</span>
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </div>
            <p className="mt-2 text-lg font-extrabold text-emerald-950">
              {insights.highestResistanceVariety?.nameBn || '—'}
            </p>
            <p className="mt-1 text-xs font-semibold text-emerald-900">
              প্রতিরোধ: {insights.highestResistanceVariety?.resistantDiseasesBn?.join(', ') || '—'}
            </p>
          </div>

          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-sky-900">
              <span>সবচেয়ে স্বল্পমেয়াদী জাত</span>
              <Clock className="h-4 w-4 text-sky-700" aria-hidden="true" />
            </div>
            <p className="mt-2 text-lg font-extrabold text-sky-950">
              {insights.fastestVariety?.nameBn || '—'}
            </p>
            <p className="mt-1 text-xs font-bold text-sky-900">
              জীবনকাল: {formatBnNumber(insights.fastestVariety?.durationDays)} দিন
            </p>
          </div>
        </section>
      )}

      {/* Yield Comparison Chart (when single crop or <= 12 varieties) */}
      {varieties.length > 0 && varieties.length <= 15 && (
        <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-extrabold text-emerald-950">
            জাতভেদে সম্ভাব্য ফলনের তুলনামূলক চিত্র (টন/হেক্টর)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={varieties}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nameBn" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="yieldPotentialTonHa" fill="#15803d" name="ফলন (টন/হেক্টর)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {varietiesEnv?.provenance && <ProvenanceBanner provenance={varietiesEnv.provenance} />}

      {/* Detailed Comparison Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-emerald-950">
            বিস্তারিত জাত তালিকা ({formatBnNumber(varieties.length)}টি)
          </h2>
          <Link href="/admin" className="text-xs font-bold text-emerald-700 hover:underline">
            অ্যাডমিন থেকে নতুন জাত যোগ/এডিট করুন →
          </Link>
        </div>

        {isFetching && varieties.length === 0 ? (
          <div className="h-40 animate-pulse rounded-2xl bg-emerald-100/70" />
        ) : (
          <div tabIndex={0} role="region" aria-labelledby="var-cap" className="krishi-table-wrap">
            <table className="krishi-table text-sm">
              <caption id="var-cap" className="sr-only">Crop Varieties Yield and Disease Resistance Comparison</caption>
              <thead>
                <tr>
                  <th>জাতের নাম</th>
                  <th>ফসল</th>
                  <th>ফলন (টন/হেঃ)</th>
                  <th>রোগ প্রতিরোধ ক্ষমতা</th>
                  <th>প্রতিরোধকৃত রোগ ও সহিষ্ণুতা</th>
                  <th>সময়কাল</th>
                  <th>উপযোগী এলাকা ও বিশেষত্ব</th>
                </tr>
              </thead>
              <tbody>
                {varieties.map((v: any) => {
                  const thumbUrl = v.imageUrl || cropImageMap.get(v.cropSlug);
                  return (
                  <tr key={v._id || v.code || v.name}>
                    <th scope="row" className="font-bold text-slate-900">
                      <div className="flex items-center gap-3 min-w-[230px]">
                        {thumbUrl ? (
                          <img
                            src={thumbUrl}
                            alt={`${v.nameBn} (${v.cropNameBn})`}
                            loading="lazy"
                            className="h-12 w-14 shrink-0 rounded-lg border border-emerald-200 object-cover shadow-xs"
                          />
                        ) : (
                          <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-xs font-extrabold text-emerald-800">
                            {v.cropNameBn?.slice(0, 2) || 'জাত'}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-extrabold text-[var(--ink)]">{v.nameBn}</div>
                          <div className="text-xs font-normal text-slate-500">
                            {v.name} • {v.developedBy} ({v.releaseYear ? formatBnNumber(v.releaseYear) : '—'})
                          </div>
                        </div>
                      </div>
                    </th>
                    <td>
                      <Link href={`/crops/${v.cropSlug}`} className="font-semibold text-emerald-800 hover:underline">
                        {v.cropNameBn}
                      </Link>
                    </td>
                    <td className="font-extrabold text-emerald-800">
                      {formatBnNumber(v.yieldPotentialTonHa)} টন
                    </td>
                    <td>
                      <ResistanceBadge score={v.diseaseResistanceScore || 3} />
                    </td>
                    <td className="text-xs text-slate-700 max-w-xs">
                      <p className="font-semibold text-emerald-950">
                        {(v.resistantDiseasesBn || []).join(', ') || 'সাধারণ সহিষ্ণুতা'}
                      </p>
                      {v.climateToleranceBn && (
                        <p className="mt-0.5 text-slate-600">জলবায়ু: {v.climateToleranceBn}</p>
                      )}
                    </td>
                    <td className="whitespace-nowrap font-semibold">
                      {formatBnNumber(v.durationDays)} দিন
                    </td>
                    <td className="text-xs text-slate-700 max-w-xs">
                      <p>{v.specialNotesBn}</p>
                      {v.suitableRegionsBn && (
                        <p className="mt-0.5 text-slate-500">এলাকা: {v.suitableRegionsBn}</p>
                      )}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
