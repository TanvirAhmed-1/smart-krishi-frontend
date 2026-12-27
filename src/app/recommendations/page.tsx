'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Filter, ShieldAlert } from 'lucide-react';
import { LocationSelector } from '@/components/LocationSelector';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { VoiceReadButton } from '@/components/VoiceReadButton';
import { formatBdt, formatBnNumber } from '@/lib/api';
import { useAppSelector } from '@/redux/hook';
import { useGetCropRecommendationsQuery } from '@/redux/features/recommendations/recommendationsApi';

export default function RecommendationsPage() {
  const location = useAppSelector((state) => state.location);
  const [area, setArea] = useState('1');
  const [unit, setUnit] = useState<'bigha' | 'decimal' | 'acre' | 'hectare'>('bigha');
  const [landType, setLandType] = useState<'High' | 'Medium High' | 'Medium Low' | 'Low'>('Medium High');
  const [season, setSeason] = useState<'Robi' | 'Kharif-1' | 'Kharif-2'>('Robi');
  const [irrigation, setIrrigation] = useState(true);
  const [manualPh, setManualPh] = useState('');

  const [appliedFilters, setAppliedFilters] = useState({
    area: '1',
    unit: 'bigha',
    landType: 'Medium High',
    season: 'Robi',
    irrigationAvailable: true,
    manualPh: '',
  });

  const { data: result, isFetching: loading } = useGetCropRecommendationsQuery({
    upazilaId: location.upazilaId,
    lat: location.lat,
    lon: location.lon,
    ...appliedFilters,
  });

  const recs: any[] = result?.data?.recommendations ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-emerald-950">
          স্মার্ট ফসল সুপারিশ ইঞ্জিন (১০০% স্বচ্ছ স্কোরিং)
        </h1>
        <p className="text-sm text-slate-600">
          আগে কৃষিগত নিরাপত্তা (মৌসুম, জমি ও বন্যার ঝুঁকি) যাচাই হয়, এরপর মাটি (৩০%), মৌসুম (২০%), লাইভ আবহাওয়া (২০%), পানি (১০%), ঐতিহাসিক ফলন (১০%) ও বাজার (১০%) অনুযায়ী স্কোর দেওয়া হয়।
        </p>
      </div>

      <LocationSelector />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setAppliedFilters({
            area: area || '1',
            unit,
            landType,
            season,
            irrigationAvailable: irrigation,
            manualPh: manualPh.trim(),
          });
        }}
        className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm"
      >
        <div className="mb-3 flex items-center gap-2 font-bold text-emerald-950">
          <Filter className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span>জমির বৈশিষ্ট্য ও মৌসুম</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label htmlFor="rec-area" className="mb-1 block text-xs font-semibold text-slate-700">
              জমির পরিমাণ
            </label>
            <input
              id="rec-area"
              type="number"
              step="0.1"
              min="0.1"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="rec-unit" className="mb-1.5 block text-xs font-semibold text-slate-700">
              একক
            </label>
            <SearchableSelect
              id="rec-unit"
              value={unit}
              onChange={(val) => setUnit(val as any)}
              placeholder="একক বাছাই..."
              searchPlaceholder="বিঘা, শতক..."
              options={[
                { value: 'bigha', label: 'বিঘা (৩৩ শতক)' },
                { value: 'decimal', label: 'শতক (Decimal)' },
                { value: 'acre', label: 'একর (১০০ শতক)' },
                { value: 'hectare', label: 'হেক্টর' },
              ]}
            />
          </div>

          <div>
            <label htmlFor="rec-landtype" className="mb-1.5 block text-xs font-semibold text-slate-700">
              জমির ধরন
            </label>
            <SearchableSelect
              id="rec-landtype"
              value={landType}
              onChange={(val) => setLandType(val as any)}
              placeholder="জমির ধরন..."
              searchPlaceholder="উঁচু, নিচু..."
              options={[
                { value: 'High', label: 'উঁচু জমি (High)' },
                { value: 'Medium High', label: 'মাঝারি উঁচু (Medium High)' },
                { value: 'Medium Low', label: 'মাঝারি নিচু (Medium Low)' },
                { value: 'Low', label: 'নিচু জমি (Low)' },
              ]}
            />
          </div>

          <div>
            <label htmlFor="rec-season" className="mb-1.5 block text-xs font-semibold text-slate-700">
              মৌসুম
            </label>
            <SearchableSelect
              id="rec-season"
              value={season}
              onChange={(val) => setSeason(val as any)}
              placeholder="মৌসুম বাছাই..."
              searchPlaceholder="রবি, খরিফ..."
              options={[
                { value: 'Robi', label: 'রবি (অক্টো–মার্চ)' },
                { value: 'Kharif-1', label: 'খরিফ-১ (মার্চ–জুলাই)' },
                { value: 'Kharif-2', label: 'খরিফ-২ (জুলাই–অক্টো)' },
              ]}
            />
          </div>

          <div>
            <label htmlFor="rec-ph" className="mb-1 block text-xs font-semibold text-slate-700">
              ল্যাব মাটির pH (ঐচ্ছিক)
            </label>
            <input
              id="rec-ph"
              type="number"
              step="0.1"
              min="3.5"
              max="9.5"
              placeholder="যেমন: 6.2"
              value={manualPh}
              onChange={(e) => setManualPh(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col justify-end gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={irrigation}
                onChange={(e) => setIrrigation(e.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              সেচ সুবিধা আছে
            </label>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {loading ? 'বিশ্লেষণ হচ্ছে...' : 'ফসল বিশ্লেষণ করুন'}
            </button>
          </div>
        </div>
      </form>

      {result?.provenance && <ProvenanceBanner provenance={result.provenance} />}

      <div className="space-y-4">
        {recs.map((crop) => {
          const breakdown = Object.values(crop.scoreBreakdown) as Array<{
            score: number;
            max: number;
            labelBn: string;
          }>;
          return (
            <article key={crop.slug} className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {crop.nameBn} ({crop.nameEn})
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold ${
                        crop.agronomicGatePassed
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-red-100 text-red-900'
                      }`}
                    >
                      {crop.agronomicGatePassed ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {crop.suitabilityCategoryBn} ({formatBnNumber(crop.suitabilityScore)}/১০০)
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    বৈজ্ঞানিক নাম: <em>{crop.scientificName}</em> • মৌসুম: {crop.seasons.join(', ')} • উৎস: {crop.sourceAttribution}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <VoiceReadButton
                    text={`${crop.nameBn}। উপযোগিতা স্কোর ${crop.suitabilityScore}। আনুমানিক লাভ ${crop.economics.expectedProfitBdt} টাকা। ${crop.reasonsBn.join(' ')}`}
                  />
                  <Link
                    href={`/crops?crop=${crop.slug}`}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    সম্পূর্ণ গাইড ও সার হিসাব
                  </Link>
                </div>
              </div>

              {crop.gateBlockedReasonBn && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-900">
                  কৃষি নিরাপত্তা সতর্কতা: {crop.gateBlockedReasonBn}
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                {breakdown.map((b) => (
                  <div key={b.labelBn} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <p className="text-[11px] font-semibold text-slate-600">{b.labelBn}</p>
                    <p className="mt-1 text-sm font-extrabold text-emerald-900">
                      {formatBnNumber(b.score)} / {formatBnNumber(b.max)}
                    </p>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full bg-emerald-600"
                        style={{ width: `${Math.round((b.score / b.max) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-emerald-50/60 p-3 text-xs sm:grid-cols-5">
                <div>
                  <span className="text-slate-600">প্রয়োজনীয় বীজ</span>
                  <p className="font-bold text-slate-900">{formatBnNumber(crop.economics.seedRequirementKg)} কেজি</p>
                </div>
                <div>
                  <span className="text-slate-600">উৎপাদন পরিসীমা</span>
                  <p className="font-bold text-slate-900">
                    {formatBnNumber(crop.economics.productionRangeTon[0])}–{formatBnNumber(crop.economics.productionRangeTon[1])} টন
                  </p>
                </div>
                <div>
                  <span className="text-slate-600">আনুমানিক খরচ</span>
                  <p className="font-bold text-slate-900">{formatBdt(crop.economics.estimatedCostBdt)}</p>
                </div>
                <div>
                  <span className="text-slate-600">সম্ভাব্য আয়</span>
                  <p className="font-bold text-slate-900">{formatBdt(crop.economics.expectedRevenueBdt)}</p>
                </div>
                <div>
                  <span className="text-slate-600">সম্ভাব্য নিট লাভ</span>
                  <p className="font-extrabold text-emerald-800">{formatBdt(crop.economics.expectedProfitBdt)}</p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
                <div>
                  <p className="font-bold text-emerald-900">কেন সুপারিশ করা হয়েছে:</p>
                  <ul className="mt-1 list-disc pl-4 space-y-0.5 text-slate-700">
                    {crop.reasonsBn.map((r: string, i: number) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-bold text-amber-900">ঝুঁকি ও সতর্কতা:</p>
                  {crop.risksBn.length > 0 ? (
                    <ul className="mt-1 list-disc pl-4 space-y-0.5 text-amber-900">
                      {crop.risksBn.map((r: string, i: number) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-slate-600">বড় কোনো কৃষি ঝুঁকি পাওয়া যায়নি; আবহাওয়া সতর্কতা অনুসরণ করুন।</p>
                  )}
                  {crop.faostatNationalBenchmark && (
                    <p className="mt-1 text-[11px] text-slate-500">
                      FAOSTAT জাতীয় বেঞ্চমার্ক ({formatBnNumber(crop.faostatNationalBenchmark.year)}): গড় ফলন{' '}
                      {formatBnNumber(crop.faostatNationalBenchmark.yieldTonnesPerHa)} টন/হেক্টর
                    </p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
