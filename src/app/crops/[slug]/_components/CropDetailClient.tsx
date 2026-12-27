'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, BarChart3, BellRing, CalendarCheck2, CalendarDays, CheckCircle2, CloudRain, FlaskConical, LocateFixed, MapPin, ShieldAlert, Sprout } from 'lucide-react';
import { CropMarketProfitPanel } from '@/components/CropMarketProfitPanel';
import { CropRotationPanel } from '@/components/CropRotationPanel';
import { FaostatInsightsPanel, computeFaostatStats } from '@/components/FaostatInsightsPanel';
import { FavoriteButton } from '@/components/FavoriteButton';
import { LocationSelector } from '@/components/LocationSelector';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { VoiceReadButton } from '@/components/VoiceReadButton';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBdt, formatBnNumber, formatSalinityBn, formatSeasonsListBn, formatWaterReqBn } from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { setSelectedLocation } from '@/redux/features/location/locationSlice';
import { useLazyResolveLocationQuery } from '@/redux/features/locations/locationsApi';
import { useCheckPlantingWindowQuery, useGenerateTasksQuery, useGetCropBySlugQuery } from '@/redux/features/crops/cropsApi';
import { useGetFarmsQuery, useStartCultivationMutation } from '@/redux/features/farms/farmsApi';
import { useCalculateFertilizerQuery } from '@/redux/features/soil/soilApi';

const TABS = [
  { id: 'overview', labelBn: 'সারসংক্ষেপ ও মাটি' },
  { id: 'market-profit', labelBn: 'বাজারদর ও লাভ' },
  { id: 'rotation', labelBn: 'ফসল পর্যায়ক্রম' },
  { id: 'varieties', labelBn: 'জাত ও বীজ' },
  { id: 'fertilizer', labelBn: 'সার ও সময়সূচি' },
  { id: 'irrigation', labelBn: 'সেচ, সংগ্রহ ও রোগ (IPM)' },
  { id: 'yield', labelBn: 'FAOSTAT ফলন' },
] as const;

export default function CropDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || 'boro-rice';
  const dispatch = useAppDispatch();
  const savedLoc = useAppSelector((state) => state.location);

  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]['id']>('overview');
  const [advisorTab, setAdvisorTab] = useState<'planting' | 'faostat'>('planting');
  const [area, setArea] = useState('1');
  const [unit, setUnit] = useState<'bigha' | 'decimal' | 'acre' | 'hectare'>('bigha');
  const [plantingDate, setPlantingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showAdvisorDetails, setShowAdvisorDetails] = useState(false);
  const [gpsMsg, setGpsMsg] = useState('');
  const [growWizardOpen, setGrowWizardOpen] = useState(false);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [newFarmName, setNewFarmName] = useState('');
  const [selectedVariety, setSelectedVariety] = useState('');
  const [cultivationResult, setCultivationResult] = useState<any>(null);

  const { data: cropEnv, isFetching } = useGetCropBySlugQuery(slug);
  const { data: fertEnv } = useCalculateFertilizerQuery({ cropSlug: slug, area, unit });
  const { data: tasksEnv } = useGenerateTasksQuery({ cropSlug: slug, area, unit, plantingDate });
  const { data: farmsEnv } = useGetFarmsQuery();
  const [startCultivation, { isLoading: startingCultivation }] = useStartCultivationMutation();
  const { data: plantingEnv, isFetching: checkingWeather } = useCheckPlantingWindowQuery({
    slug,
    upazilaId: savedLoc.upazilaId,
    lat: savedLoc.lat,
    lon: savedLoc.lon,
  });
  const [triggerResolve] = useLazyResolveLocationQuery();

  const crop = cropEnv?.data;
  const planting = plantingEnv?.data;
  const savedFarms = farmsEnv?.data || [];
  const faostatStats = computeFaostatStats(crop?.historicalYields || []);

  const handleStartCultivation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crop) return;
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore unsupported browsers
      }
    }
    const res = await startCultivation({
      farmId: selectedFarmId || undefined,
      farmName: selectedFarmId ? undefined : newFarmName.trim() || `${crop.nameBn} চাষাবাদ খামার`,
      upazilaId: savedLoc.upazilaId,
      cropSlug: crop.slug,
      varietyName: selectedVariety || crop.varieties?.[0]?.nameBn || '',
      plantingDate,
      area: Number(area) || 1,
      unit,
    }).unwrap();
    setCultivationResult(res);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`স্মার্ট কৃষি AI — ${crop.nameBn} চাষ শুরু`, {
          body: `${res.tasksCreated}টি কাজ ও ${res.notificationsCreated}টি সময়ে-সময়ে নোটিফিকেশন চালু হয়েছে।`,
        });
      } catch {
        // ignore
      }
    }
  };

  const handleQuickGps = () => {
    if (!navigator.geolocation) {
      setGpsMsg('আপনার ব্রাউজারে GPS নেই — নিচের বাটন থেকে এলাকা বাছাই করুন।');
      setShowLocationPicker(true);
      return;
    }
    setGpsMsg('আপনার লোকেশন নেওয়া হচ্ছে...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        try {
          const resolved = await triggerResolve({ lat, lon }).unwrap();
          dispatch(
            setSelectedLocation({
              divisionId: resolved.division.id,
              districtId: resolved.district.id,
              upazilaId: resolved.upazila.id,
              lat,
              lon,
              labelBn: `${resolved.upazila.bn_name}, ${resolved.district.bn_name} (GPS)`,
            }),
          );
          setGpsMsg(`শনাক্ত: ${resolved.upazila.bn_name}, ${resolved.district.bn_name}`);
        } catch {
          setGpsMsg('উপজেলা শনাক্ত করা যায়নি — তালিকা থেকে বাছাই করুন।');
          setShowLocationPicker(true);
        }
      },
      () => {
        setGpsMsg('GPS অনুমতি দেওয়া হয়নি — নিচের বাটন থেকে এলাকা বাছাই করুন।');
        setShowLocationPicker(true);
      },
      { timeout: 8000 },
    );
  };

  if (isFetching && !crop) {
    return <div className="h-64 animate-pulse rounded-2xl bg-emerald-100/70" />;
  }

  if (!crop) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-bold text-red-900">ফসলটি পাওয়া যায়নি।</p>
        <Link href="/crops" className="mt-2 inline-block text-sm font-bold text-emerald-700 underline">
          সব ফসলে ফিরে যান
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/crops" className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        সব ফসল ও ক্যাটাগরিতে ফিরে যান
      </Link>

      <section className="overflow-hidden rounded-[var(--radius-hero)] bg-gradient-to-br from-[#072617] via-[#0c3e26] to-[#15803d] text-white shadow-[var(--shadow-elevated)]">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {crop.imageUrl && (
            <div className="relative h-56 w-full sm:h-72 md:col-span-5 md:h-full md:min-h-[260px]">
              <img
                src={crop.imageUrl}
                alt={crop.nameBn}
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#072617]/75 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#072617]/50"
              />
            </div>
          )}

          <div
            className={`${crop.imageUrl ? 'md:col-span-7' : 'md:col-span-12'} flex flex-col justify-between gap-4 p-5 sm:p-8`}
          >
            <div>
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-amber-200 backdrop-blur-xs">
                {crop.categoryBn} • মৌসুম: {formatSeasonsListBn(crop.seasons)}
              </span>
              <h1 className="mt-2.5 text-2xl font-black leading-tight sm:text-4xl">
                {crop.nameBn}{' '}
                <span className="text-lg font-bold text-emerald-200 sm:text-2xl">({crop.nameEn})</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-emerald-50/95">
                {crop.descriptionBn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setGrowWizardOpen((v) => !v)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-control)] bg-amber-400 px-4 py-2 text-xs font-black text-emerald-950 shadow-md transition hover:bg-amber-300 sm:text-sm"
              >
                <Sprout className="h-4 w-4 shrink-0" aria-hidden="true" />
                {growWizardOpen ? 'চাষের ফর্ম বন্ধ করুন' : 'জমিতে চাষ শুরু করুন'}
              </button>
              <FavoriteButton cropSlug={crop.slug} />
              <VoiceReadButton
                text={`${crop.nameBn}। সময়কাল ${crop.durationDays.min} থেকে ${crop.durationDays.max} দিন। ${crop.soilRequirementsBn} ${crop.landPreparationBn}`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* One-Glance Farmer Quick Decision Strip (Clean & Scannable) */}
      <section aria-label="তাৎক্ষণিক রোপণ ও ফলন তথ্য" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="krishi-card flex items-start justify-between gap-3 p-4">
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-bold text-[var(--ink-muted)]">
              এখন লাগানো যাবে? ({savedLoc.labelBn})
            </p>
            <p
              className="text-sm font-black"
              style={{
                color: planting?.verdict === 'SAFE' ? 'var(--status-profit)' : 'var(--status-warning)',
              }}
            >
              {planting
                ? planting.verdict === 'SAFE'
                  ? 'হ্যাঁ, এখন রোপণের উপযুক্ত সময়'
                  : planting.verdictTitleBn || 'সতর্কতা দেখে লাগান'
                : 'আবহাওয়া যাচাই হচ্ছে...'}
            </p>
            <p className="text-[11px] text-[var(--ink-muted)]">
              {planting?.idealMonthsBn ? `সেরা সময়: ${planting.idealMonthsBn}` : formatSeasonsListBn(crop.seasons)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvisorDetails((v) => !v)}
            className="shrink-0 rounded-full border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-1.5 text-[11px] font-bold text-[var(--brand-dark)] hover:border-[var(--brand)]"
          >
            {showAdvisorDetails ? 'লুকান' : '৫ দিন দেখুন'}
          </button>
        </div>

        <div className="krishi-card flex items-center justify-between gap-3 p-4">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-[var(--ink-muted)]">জীবনকাল ও সম্ভাব্য ফলন</p>
            <p className="text-sm font-black text-[var(--ink)] tabular-nums">
              {formatBnNumber(crop.durationDays.min)}–{formatBnNumber(crop.durationDays.max)} দিন •{' '}
              <span className="text-[var(--brand)]">
                {formatBnNumber(crop.expectedYieldTonPerHa.min)}–{formatBnNumber(crop.expectedYieldTonPerHa.max)} টন/হেঃ
              </span>
            </p>
            <p className="text-[11px] text-[var(--ink-muted)]">
              পানির চাহিদা: {formatWaterReqBn(crop.waterRequirement)}
            </p>
          </div>
        </div>

        <div className="krishi-card flex items-center justify-between gap-3 p-4">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-[var(--ink-muted)]">এলাকা ও লোকেশন</p>
            <p className="truncate text-sm font-black text-[var(--ink)]">{savedLoc.labelBn}</p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={handleQuickGps}
                className="inline-flex min-h-0 items-center gap-1 rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--brand-dark)]"
              >
                <LocateFixed className="h-3 w-3" aria-hidden="true" /> GPS
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAdvisorDetails(true);
                  setShowLocationPicker((v) => !v);
                }}
                className="inline-flex min-h-0 items-center gap-1 rounded-full border border-[var(--border)] bg-white px-2.5 py-1 text-[11px] font-bold text-[var(--ink)]"
              >
                <MapPin className="h-3 w-3" aria-hidden="true" /> এলাকা বদলান
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Expandable 5-Day Planting Weather & FAOSTAT Panel */}
      {showAdvisorDetails && (
        <section className="krishi-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-3">
          <div role="tablist" aria-label="রোপণ যাচাই ও FAOSTAT ফলন ট্যাব" className="flex flex-wrap gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={advisorTab === 'planting'}
              onClick={() => setAdvisorTab('planting')}
              className={`inline-flex min-h-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                advisorTab === 'planting'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'border border-emerald-200 bg-emerald-50/70 text-emerald-950 hover:bg-emerald-100'
              }`}
            >
              <CalendarCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>এখন কি {crop.nameBn} লাগানো যাবে? (৫ দিনের আবহাওয়া)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={advisorTab === 'faostat'}
              onClick={() => setAdvisorTab('faostat')}
              className={`inline-flex min-h-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                advisorTab === 'faostat'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'border border-emerald-200 bg-amber-50/80 text-amber-950 hover:bg-amber-100'
              }`}
            >
              <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>FAOSTAT জাতীয় ফলন ও ব্যবহার</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 min-w-0 space-y-4">
            {advisorTab === 'planting' ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="flex items-start gap-2 text-base sm:text-lg font-extrabold text-emerald-950">
                      <CalendarCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                      <span>এখন কি {crop.nameBn} লাগানো যাবে? ও ৫ দিনের আবহাওয়া যাচাই</span>
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-600">
                      আপনার জমির লোকেশন দিলে আগামী ৫ দিনের বৃষ্টি ও তাপমাত্রা দেখে নিরাপদ রোপণের তারিখ বলে দেবে।
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleQuickGps}
                      className="inline-flex min-h-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-800"
                    >
                      <LocateFixed className="h-4 w-4 shrink-0" aria-hidden="true" />
                      আমার লোকেশন (GPS) দিন
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLocationPicker((v) => !v)}
                      className="inline-flex min-h-0 items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-950 hover:bg-emerald-100"
                    >
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {showLocationPicker ? 'এলাকা নির্বাচক লুকান' : 'অথবা এলাকা বাছাই করুন'}
                    </button>
                  </div>
                </div>

                {gpsMsg && <p className="text-xs font-semibold text-emerald-800">{gpsMsg}</p>}
                {showLocationPicker && <LocationSelector />}

                {checkingWeather && !planting ? (
                  <div className="h-28 animate-pulse rounded-xl bg-emerald-50" />
                ) : planting ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div
                        className={`rounded-xl border p-4 text-xs space-y-1 ${
                          planting.canPlantNowCalendar
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                            : 'border-amber-300 bg-amber-50 text-amber-950'
                        }`}
                      >
                        <p className="font-extrabold text-sm">
                          ১. চলতি সময় যাচাই ({planting.currentMonthBn} • {planting.activeSeasonBn})
                        </p>
                        <p className="text-sm font-semibold">{planting.calendarMessageBn}</p>
                        {planting.idealMonthsBn && (
                          <p className="text-[11.5px] opacity-85">সেরা রোপণ সময়: {planting.idealMonthsBn}</p>
                        )}
                      </div>

                      <div
                        className={`rounded-xl border p-4 text-xs space-y-1 ${
                          planting.verdict === 'SAFE'
                            ? 'border-emerald-300 bg-emerald-100/70 text-emerald-950'
                            : planting.verdict === 'CAUTION'
                              ? 'border-amber-300 bg-amber-50 text-amber-950'
                              : 'border-red-300 bg-red-50 text-red-950'
                        }`}
                      >
                        <p className="font-extrabold text-sm flex items-center gap-1.5">
                          <CloudRain className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>২. {planting.location?.upazilaBn}, {planting.location?.districtBn} — আগামী ৫ দিনের আবহাওয়া</span>
                        </p>
                        <p className="text-sm font-bold">{planting.verdictTitleBn}</p>
                        <p className="text-[11.5px]">
                          আগামী ৫ দিনে মোট সম্ভাব্য বৃষ্টি: <strong>{formatBnNumber(planting.rainNext5DaysMm)} মি.মি.</strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-amber-50 p-4">
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-800">
                          স্মার্ট রোপণ পরামর্শ
                        </p>
                        <p className="text-sm font-extrabold text-emerald-950">{planting.recommendationBn}</p>
                      </div>
                      {planting.recommendedStartDate && (
                        <button
                          type="button"
                          onClick={() => {
                            setPlantingDate(planting.recommendedStartDate);
                            setActiveTab('fertilizer');
                          }}
                          className="shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-amber-700"
                        >
                          {planting.recommendedStartDateBn} থেকে সময়সূচি দেখুন →
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {(planting.forecast5Days || []).map((day: any) => (
                        <div
                          key={day.date}
                          className={`rounded-xl border p-2.5 text-xs ${
                            day.status === 'SAFE'
                              ? 'border-emerald-200 bg-emerald-50/40'
                              : 'border-amber-300 bg-amber-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-slate-900">{day.dateBn}</span>
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                                day.status === 'SAFE'
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-amber-700 text-white'
                              }`}
                            >
                              {day.status === 'SAFE' ? 'নিরাপদ' : 'ঝুঁকি'}
                            </span>
                          </div>
                          <p className="mt-1 font-semibold text-slate-700">
                            {formatBnNumber(Math.round(day.tempMaxC))}° / {formatBnNumber(Math.round(day.tempMinC))}°C
                          </p>
                          <p className="text-[11px] text-sky-800">
                            বৃষ্টি: {formatBnNumber(day.precipitationMm)} মিমি ({formatBnNumber(day.rainProbabilityPercent)}%)
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            ) : (
              <FaostatInsightsPanel
                cropNameBn={crop.nameBn}
                cropNameEn={crop.nameEn}
                faostatItem={crop.faostatItem}
                expectedYieldTonPerHa={crop.expectedYieldTonPerHa}
                historicalYields={crop.historicalYields}
              />
            )}
          </div>

          {/* Right Side Contextual Card */}
          <aside className="lg:col-span-4 rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/80 via-white to-amber-50/60 p-4 space-y-3">
            {advisorTab === 'planting' ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-950">
                    <BarChart3 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    FAOSTAT জাতীয় ফলন
                  </span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                    NATIONAL
                  </span>
                </div>

                {faostatStats ? (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl border border-emerald-200 bg-white p-2.5">
                      <span className="block text-[10.5px] text-slate-500">
                        সবশেষ ({formatBnNumber(faostatStats.latest.year)})
                      </span>
                      <strong className="text-sm font-extrabold text-emerald-900">
                        {formatBnNumber(faostatStats.latest.yieldTonnesPerHa)} টন/হেঃ
                      </strong>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-white p-2.5">
                      <span className="block text-[10.5px] text-slate-500">৩-বছরের গড়</span>
                      <strong className="text-sm font-extrabold text-emerald-900">
                        {formatBnNumber(faostatStats.avg3)} টন/হেঃ
                      </strong>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-xl border border-emerald-200 bg-white p-2.5 text-xs text-slate-700">
                    গবেষণা বেঞ্চমার্ক: <strong>{formatBnNumber(crop.expectedYieldTonPerHa.min)}–{formatBnNumber(crop.expectedYieldTonPerHa.max)} টন/হেঃ</strong>
                  </p>
                )}

                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs space-y-1 text-slate-700">
                  <p className="font-extrabold text-sky-950">FAOSTAT কী কাজে লাগে?</p>
                  <p className="leading-relaxed">
                    জাতিসংঘের (FAO) আসল বাংলাদেশ গড় উৎপাদন ডাটা দিয়ে আপনার সম্ভাব্য ফলন ও লাভ বাস্তবসম্মত কি না তা যাচাই করা হয় (তবে এটি জাতীয় গড়, উপজেলার নয়)।
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setAdvisorTab('faostat')}
                  className="w-full min-h-0 rounded-xl bg-emerald-700 px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-800"
                >
                  FAOSTAT চার্ট ও বিস্তারিত দেখুন →
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-950">
                    <CloudRain className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    ৫ দিনের আবহাওয়া স্ট্যাটাস
                  </span>
                  {planting && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                      {planting.verdict === 'SAFE' ? 'নিরাপদ' : 'সতর্কতা'}
                    </span>
                  )}
                </div>

                {planting ? (
                  <div className="space-y-2 text-xs text-slate-700">
                    <p className="font-bold text-emerald-950">
                      {planting.location?.upazilaBn}, {planting.location?.districtBn}
                    </p>
                    <p className="rounded-xl border border-emerald-200 bg-white p-2.5 font-semibold text-emerald-900">
                      {planting.verdictTitleBn} (সম্ভাব্য বৃষ্টি: {formatBnNumber(planting.rainNext5DaysMm)} মি.মি.)
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-600">লোকেশন অনুযায়ী আবহাওয়া লোড হচ্ছে...</p>
                )}

                <button
                  type="button"
                  onClick={() => setAdvisorTab('planting')}
                  className="w-full min-h-0 rounded-xl border border-emerald-300 bg-white px-3.5 py-2.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-50"
                >
                  ← রোপণ ও আবহাওয়া যাচাইয়ে ফিরুন
                </button>
              </>
            )}
          </aside>
        </div>
      </section>
      )}

      {/* Interactive "I Want to Grow This Crop" Wizard + Reminder Activator (Shown when user clicks Start) */}
      {(growWizardOpen || cultivationResult) && (
      <section className="krishi-card border-2 border-emerald-500/35 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-emerald-950">
              <Sprout className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              আপনি কি আপনার জমিতে {crop.nameBn} ফলাতে চান?
            </h2>
            <p className="text-xs text-slate-700">
              কবে লাগাবেন ও জমির মাপ দিলে কত দিন পর কোন সার, বালাইনাশক/ওষুধ কতটুকু দিতে হবে তা হিসাব করে সময়ে সময়ে নোটিফিকেশন দেওয়া হবে।
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!growWizardOpen && planting?.recommendedStartDate) {
                setPlantingDate(planting.recommendedStartDate);
              }
              setGrowWizardOpen((v) => !v);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white shadow hover:bg-emerald-800"
          >
            <BellRing className="h-4 w-4" aria-hidden="true" />
            {growWizardOpen ? 'ফর্ম বন্ধ করুন' : `হ্যাঁ, ${crop.nameBn} ফলাতে চাই (শুরু করুন)`}
          </button>
        </div>

        {growWizardOpen && (
          <form onSubmit={handleStartCultivation} className="space-y-4 rounded-xl border border-emerald-200 bg-white p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              <div>
                <label htmlFor="grow-farm" className="mb-1 block font-bold text-slate-700">১. খামার নির্বাচন / নতুন খামার</label>
                <SearchableSelect
                  id="grow-farm"
                  value={selectedFarmId}
                  onChange={setSelectedFarmId}
                  placeholder="+ নতুন খামার তৈরি করুন"
                  searchPlaceholder="খামারের নাম..."
                  options={[
                    { value: '', label: '+ নতুন খামার তৈরি করে শুরু করুন' },
                    ...savedFarms.map((f: any) => ({
                      value: f._id,
                      label: `${f.farmName} (${f.upazilaBn})`,
                    })),
                  ]}
                />
                {!selectedFarmId && (
                  <input
                    placeholder={`${crop.nameBn} চাষাবাদ খামার`}
                    value={newFarmName}
                    onChange={(e) => setNewFarmName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                )}
              </div>

              <div>
                <label htmlFor="grow-area" className="mb-1 block font-bold text-slate-700">২. জমির মাপ ও একক</label>
                <div className="flex gap-1.5">
                  <Input
                    id="grow-area"
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-20 font-bold"
                  />
                  <div className="min-w-0 flex-1">
                    <SearchableSelect
                      value={unit}
                      onChange={(val) => setUnit(val as any)}
                      placeholder="একক..."
                      searchPlaceholder="বিঘা, শতক..."
                      options={[
                        { value: 'bigha', label: 'বিঘা (৩৩ শতক)' },
                        { value: 'decimal', label: 'শতক' },
                        { value: 'acre', label: 'একর' },
                        { value: 'hectare', label: 'হেক্টর' },
                      ]}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="grow-date" className="mb-1 block font-bold text-slate-700">৩. কবে লাগাবেন (রোপণের তারিখ)</label>
                <input
                  id="grow-date"
                  type="date"
                  value={plantingDate}
                  onChange={(e) => setPlantingDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 font-bold"
                />
              </div>

              <div>
                <label htmlFor="grow-var" className="mb-1 block font-bold text-slate-700">৪. জাত (ঐচ্ছিক)</label>
                <SearchableSelect
                  id="grow-var"
                  value={selectedVariety}
                  onChange={setSelectedVariety}
                  placeholder="জাত নির্বাচন করুন..."
                  searchPlaceholder="জাতের নাম..."
                  options={(crop.varieties || []).map((v: any) => ({
                    value: v.nameBn,
                    label: v.nameBn,
                  }))}
                />
              </div>
            </div>

            {tasksEnv?.data?.summaryInputs && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs space-y-2">
                <p className="font-extrabold text-emerald-950">
                  আপনার {formatBnNumber(tasksEnv.data.summaryInputs.area)} {tasksEnv.data.summaryInputs.unitLabelBn} জমির জন্য মোট প্রয়োজনীয় উপকরণ ও মাত্রা:
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                  <div className="rounded-lg bg-white p-2 border">
                    <span className="text-[11px] text-slate-500 block">বীজ</span>
                    <strong className="text-emerald-900">{formatBnNumber(tasksEnv.data.summaryInputs.seedKg)} কেজি</strong>
                  </div>
                  <div className="rounded-lg bg-white p-2 border">
                    <span className="text-[11px] text-slate-500 block">গোবর/জৈব সার</span>
                    <strong className="text-emerald-900">{formatBnNumber(tasksEnv.data.summaryInputs.compostKg)} কেজি</strong>
                  </div>
                  <div className="rounded-lg bg-white p-2 border">
                    <span className="text-[11px] text-slate-500 block">ইউরিয়া (মোট)</span>
                    <strong className="text-emerald-900">{formatBnNumber(tasksEnv.data.summaryInputs.ureaTotalKg)} কেজি</strong>
                  </div>
                  <div className="rounded-lg bg-white p-2 border">
                    <span className="text-[11px] text-slate-500 block">টিএসপি</span>
                    <strong className="text-emerald-900">{formatBnNumber(tasksEnv.data.summaryInputs.tspTotalKg)} কেজি</strong>
                  </div>
                  <div className="rounded-lg bg-white p-2 border">
                    <span className="text-[11px] text-slate-500 block">এমওপি (পটাশ)</span>
                    <strong className="text-emerald-900">{formatBnNumber(tasksEnv.data.summaryInputs.mopTotalKg)} কেজি</strong>
                  </div>
                  <div className="rounded-lg bg-white p-2 border">
                    <span className="text-[11px] text-slate-500 block">জিপসাম / দস্তা</span>
                    <strong className="text-emerald-900">{formatBnNumber(tasksEnv.data.summaryInputs.gypsumTotalKg)} / {formatBnNumber(tasksEnv.data.summaryInputs.zincKg)} কেজি</strong>
                  </div>
                  <div className="rounded-lg bg-white p-2 border">
                    <span className="text-[11px] text-slate-500 block">ওষুধ স্প্রে পানি</span>
                    <strong className="text-amber-800">{formatBnNumber(tasksEnv.data.summaryInputs.sprayWaterLiters)} লিটার</strong>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11.5px] text-slate-600">
                কনফার্ম করলে MongoDB-তে আপনার খামার, ৮ ধাপের সার-সেচ-ওষুধের সময়সূচি এবং সময়ে সময়ে নোটিফিকেশন রিমাইন্ডার সেভ হবে।
              </p>
              <button
                type="submit"
                disabled={startingCultivation}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-amber-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {startingCultivation ? 'সংরক্ষণ হচ্ছে...' : 'চাষ শুরু ও নোটিফিকেশন চালু করুন'}
              </button>
            </div>
          </form>
        )}

        {cultivationResult && (
          <div className="rounded-xl border border-emerald-400 bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-extrabold text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                অভিনন্দন! {crop.nameBn} চাষাবাদ পরিকল্পনা ও {formatBnNumber(cultivationResult.notificationsCreated)}টি নোটিফিকেশন চালু হয়েছে।
              </p>
              <Link href="/farms" className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800">
                আমার খামার ও কাজের তালিকা দেখুন →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {(cultivationResult.schedule?.tasks || []).map((t: any) => (
                <div key={t.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-emerald-950">{t.titleBn}</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-bold text-emerald-900">
                      {t.daysAfterLabelBn} ({t.scheduledDate})
                    </span>
                  </div>
                  <p className="font-bold text-amber-900">মাত্রা/পরিমাণ: {t.quantitySummaryBn}</p>
                  <p className="text-slate-700">{t.instructionsBn}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
      )}

      {/* Clean Scrollable Pill Tablist */}
      <div
        role="tablist"
        aria-label="ফসল বিস্তারিত"
        className="flex flex-nowrap gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible sm:pb-0"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setActiveTab(t.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold whitespace-nowrap transition ${
              activeTab === t.id
                ? 'bg-[var(--brand)] text-white shadow-sm'
                : 'border border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--brand)] hover:bg-[var(--surface-muted)]'
            }`}
          >
            {t.labelBn}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="krishi-card p-5 space-y-3">
              <h2 className="text-lg font-extrabold text-[var(--ink)]">মাটি, আবহাওয়া ও খরচের হিসাব</h2>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">{crop.soilRequirementsBn}</p>
              <dl className="grid grid-cols-2 gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3.5 text-xs tabular-nums">
                <div><dt className="text-[var(--ink-muted)]">আদর্শ তাপমাত্রা</dt><dd className="mt-0.5 font-extrabold text-[var(--ink)]">{formatBnNumber(crop.tempRangeC.min)}–{formatBnNumber(crop.tempRangeC.max)}°C</dd></div>
                <div><dt className="text-[var(--ink-muted)]">মাটির pH</dt><dd className="mt-0.5 font-extrabold text-[var(--ink)]">{formatBnNumber(crop.soilPh.min)}–{formatBnNumber(crop.soilPh.max)}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">পানির চাহিদা</dt><dd className="mt-0.5 font-extrabold text-sky-900">{formatWaterReqBn(crop.waterRequirement)}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">লবণাক্ততা সহিষ্ণুতা</dt><dd className="mt-0.5 font-extrabold text-amber-900">{formatSalinityBn(crop.salinityTolerance)}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">উৎপাদন খরচ (প্রতি হেক্টর)</dt><dd className="mt-0.5 font-extrabold text-[var(--ink)]">{formatBdt(crop.estimatedCostBdtPerHa)}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">সম্ভাব্য ফলন</dt><dd className="mt-0.5 font-extrabold text-[var(--brand-dark)]">{formatBnNumber(crop.expectedYieldTonPerHa.min)}–{formatBnNumber(crop.expectedYieldTonPerHa.max)} টন/হেঃ</dd></div>
              </dl>
              <div className="pt-1">
                <h3 className="text-xs font-bold text-[var(--ink-muted)] mb-1.5">উপযোগী কৃষি অঞ্চল (AEZ)</h3>
                <div className="flex flex-wrap gap-1.5">
                  {crop.suitableAez.map((aez: string) => (
                    <span key={aez} className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--brand-dark)]">
                      {aez}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="krishi-card p-5 space-y-3">
              <h2 className="text-lg font-extrabold text-[var(--ink)]">জমি তৈরি ও প্রধান রোগ</h2>
              {(() => {
                const lpImages: string[] = Array.from(
                  new Set([
                    ...(Array.isArray(crop.landPreparationImages) ? crop.landPreparationImages : []),
                    ...(crop.landPreparationImageUrl ? [crop.landPreparationImageUrl] : []),
                  ].filter(Boolean)),
                );
                if (lpImages.length === 0) return null;
                return (
                  <div className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface-muted)] p-2">
                    <div className={`grid gap-2 ${lpImages.length === 1 ? 'grid-cols-1' : lpImages.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
                      {lpImages.map((imgUrl, idx) => (
                        <a
                          key={`${imgUrl}-${idx}`}
                          href={imgUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group block overflow-hidden rounded-lg border border-emerald-200/80 bg-white ${
                            lpImages.length === 3 && idx === 0 ? 'col-span-2 sm:col-span-1' : ''
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`${crop.nameBn} জমি তৈরি — চিত্র ${formatBnNumber(idx + 1)}`}
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            className="h-36 w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </a>
                      ))}
                    </div>
                    <p className="px-1 text-[11px] font-semibold text-[var(--brand-dark)]">
                      জমি তৈরি ও রোপণের চিত্র ({formatBnNumber(lpImages.length)}টি ছবি) — বড় করে দেখতে ছবিতে ক্লিক করুন
                    </p>
                  </div>
                );
              })()}
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">{crop.landPreparationBn}</p>
              {crop.diseases?.length > 0 && (
                <div className="rounded-[var(--radius-control)] border border-amber-200 bg-amber-50/70 p-3 text-xs space-y-2.5">
                  <h3 className="font-extrabold text-amber-950">প্রধান রোগ ও লক্ষণ (একাধিক ছবিসহ চিনুন):</h3>
                  {crop.diseases.map((d: any) => {
                    const diseaseImages: string[] = Array.from(
                      new Set([
                        ...(Array.isArray(d.images) ? d.images : []),
                        ...(d.imageUrl ? [d.imageUrl] : []),
                      ].filter(Boolean)),
                    );
                    return (
                      <div key={d.nameBn} className="space-y-2 rounded-lg bg-white/95 p-3 border border-amber-100">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <p className="font-extrabold text-amber-950">{d.nameBn}</p>
                          <VoiceReadButton
                            text={`${d.nameBn}। লক্ষণ: ${d.symptomsBn}। সমাধান: ${d.ipmBn}`}
                          />
                        </div>
                        {diseaseImages.length > 0 && (
                          <div className="flex gap-2 overflow-x-auto pb-1">
                            {diseaseImages.map((imgUrl, idx) => (
                              <a
                                key={`${imgUrl}-${idx}`}
                                href={imgUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="shrink-0 overflow-hidden rounded-lg border border-amber-200"
                              >
                                <img
                                  src={imgUrl}
                                  alt={`${d.nameBn} — নমুনা ${formatBnNumber(idx + 1)}`}
                                  loading="lazy"
                                  className="h-20 w-28 object-cover transition hover:scale-105"
                                />
                              </a>
                            ))}
                          </div>
                        )}
                        <div className="space-y-1 text-slate-800">
                          <p><strong>লক্ষণ:</strong> {d.symptomsBn}</p>
                          <p className="font-semibold text-emerald-900"><strong>সমাধান:</strong> {d.ipmBn}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Full-Width Growth Stages Grid (Never squished!) */}
          {crop.growthStages?.length > 0 && (
            <section className="krishi-card p-5 space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--ink)]">
                  ফসলের বৃদ্ধি ধাপ — কবে কেমন বড় হবে (ছবি ও ভয়েসসহ)
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  প্রতিটি ধাপে কত দিনে কী হয় দেখুন এবং শুনতে ভয়েস বাটনে চাপ দিন।
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {crop.growthStages.map((st: any, idx: number) => {
                  const stageText = st.guidanceBn || st.descriptionBn || '';
                  return (
                    <div
                      key={`${st.nameBn}-${idx}`}
                      className="flex flex-col justify-between overflow-hidden rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface-elevated)] shadow-xs"
                    >
                      <div className="relative">
                        {st.imageUrl ? (
                          <img
                            src={st.imageUrl}
                            alt={`${crop.nameBn} — ${st.nameBn}`}
                            loading="lazy"
                            className="aspect-[16/10] w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-emerald-50 to-teal-50 px-3 text-center">
                            <span className="rounded-full bg-[var(--brand)] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                              ধাপ {formatBnNumber(idx + 1)}
                            </span>
                            <span className="text-xs font-bold text-[var(--brand-dark)] whitespace-nowrap">
                              দিন {formatBnNumber(st.dayStart)}–{formatBnNumber(st.dayEnd)}
                            </span>
                          </div>
                        )}
                        {st.imageUrl && (
                          <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-950/85 px-2.5 py-0.5 text-[11px] font-extrabold text-white backdrop-blur-xs">
                            ধাপ {formatBnNumber(idx + 1)}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-3.5 space-y-2.5">
                        <div className="space-y-1">
                          <p className="text-sm font-extrabold text-[var(--ink)]">{st.nameBn}</p>
                          {stageText && (
                            <p className="text-xs leading-relaxed text-[var(--ink-muted)]">{stageText}</p>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--brand-dark)] whitespace-nowrap">
                            দিন {formatBnNumber(st.dayStart)} – {formatBnNumber(st.dayEnd)}
                          </span>
                          <VoiceReadButton
                            text={`ধাপ ${idx + 1}: ${st.nameBn}। এটি চাষের ${st.dayStart} থেকে ${st.dayEnd} দিনের মধ্যে হয়ে থাকে। ${stageText}`}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {activeTab === 'varieties' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-extrabold text-emerald-950">
                <Sprout className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                অনুমোদিত জাতসমূহ ({formatBnNumber(crop.varieties.length)}টি)
              </h2>
              <Link href={`/varieties?crop=${crop.slug}`} className="text-xs font-bold text-emerald-700 underline">
                সর্বোচ্চ ফলন ও রোগ প্রতিরোধ তুলনা দেখুন →
              </Link>
            </div>
            <div className="space-y-3">
              {crop.varieties.map((v: any) => (
                <div key={v._id || v.name} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-extrabold text-emerald-900">{v.nameBn} ({v.name})</p>
                    {v.diseaseResistanceScore && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                        রোগ প্রতিরোধ: {formatBnNumber(v.diseaseResistanceScore)}/৫
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-slate-600">
                    উদ্ভাবক: {v.developedBy} • জীবনকাল: {formatBnNumber(v.durationDays)} দিন • সম্ভাব্য ফলন: {formatBnNumber(v.yieldPotentialTonHa)} টন/হেঃ
                  </p>
                  {v.resistantDiseasesBn?.length > 0 && (
                    <p className="mt-1 font-semibold text-emerald-800">
                      প্রতিরোধী: {v.resistantDiseasesBn.join(', ')}
                    </p>
                  )}
                  <p className="mt-1 font-medium text-slate-800">{v.specialNotesBn || v.noteBn}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3 text-sm">
            <h2 className="font-extrabold text-emerald-950">বীজ ব্যবস্থাপনা ও রোপণ পদ্ধতি</h2>
            <p><strong>বীজের হার:</strong> প্রতি হেক্টরে {formatBnNumber(crop.seedRateKgPerHa)} কেজি</p>
            {crop.seedManagement && (
              <>
                <p><strong>বীজ শোধন:</strong> {crop.seedManagement.seedTreatmentBn}</p>
                <p><strong>দূরত্ব (Spacing):</strong> {crop.seedManagement.spacingBn}</p>
                <p><strong>রোপণ গভীরতা:</strong> {crop.seedManagement.plantingDepthBn}</p>
              </>
            )}
          </div>
        </div>
      )}

      {activeTab === 'fertilizer' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-4">
            <h2 className="flex items-center gap-2 font-extrabold text-emerald-950">
              <FlaskConical className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              জমির মাপ অনুযায়ী সার ক্যালকুলেটর
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="d-area" className="mb-1 block text-xs font-semibold">পরিমাণ</label>
                <input id="d-area" type="number" min="0.1" step="0.1" value={area} onChange={(e) => setArea(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="d-unit" className="mb-1.5 block text-xs font-semibold">একক</label>
                <SearchableSelect
                  id="d-unit"
                  value={unit}
                  onChange={(val) => setUnit(val as any)}
                  placeholder="একক..."
                  searchPlaceholder="বিঘা, শতক..."
                  options={[
                    { value: 'bigha', label: 'বিঘা (৩৩ শতক)' },
                    { value: 'decimal', label: 'শতক' },
                    { value: 'acre', label: 'একর' },
                    { value: 'hectare', label: 'হেক্টর' },
                  ]}
                />
              </div>
              <div>
                <label htmlFor="d-date" className="mb-1 block text-xs font-semibold">রোপণের তারিখ</label>
                <input id="d-date" type="date" value={plantingDate} onChange={(e) => setPlantingDate(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>

            {fertEnv?.data?.fertilizers.map((f: any) => (
              <div key={f.nameEn} className="rounded-xl bg-emerald-50/70 p-3 text-xs">
                <div className="flex justify-between font-extrabold text-emerald-950">
                  <span>{f.nameBn}</span>
                  <span>{formatBnNumber(f.totalKg)} কেজি</span>
                </div>
                <p className="mt-0.5 text-slate-600">{f.timingBn}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3">
            <h2 className="flex items-center gap-2 font-extrabold text-emerald-950">
              <CalendarDays className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              স্বয়ংক্রিয় চাষাবাদ সময়সূচি
            </h2>
            {tasksEnv?.data?.tasks.map((t: any) => (
              <div key={t.id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-1">
                <div className="flex justify-between font-bold text-emerald-900">
                  <span>{t.titleBn}</span>
                  <span>{t.daysAfterLabelBn || `দিন ${formatBnNumber(t.dayOffset)}`} ({t.scheduledDate})</span>
                </div>
                {t.quantitySummaryBn && (
                  <p className="font-bold text-amber-900">পরিমাণ: {t.quantitySummaryBn}</p>
                )}
                <p className="text-slate-700">{t.instructionsBn}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'irrigation' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3 text-sm">
            <h2 className="font-extrabold text-emerald-950">সেচ ও ফসল সংগ্রহ নির্দেশিকা</h2>
            <p><strong>সেচ ব্যবস্থাপনা:</strong> {crop.irrigationGuideBn}</p>
            <p><strong>ফসল সংগ্রহ ও সংরক্ষণ:</strong> {crop.harvestingGuideBn}</p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3">
            <h2 className="flex items-center gap-2 font-extrabold text-amber-950">
              <ShieldAlert className="h-5 w-5 text-amber-700" aria-hidden="true" />
              প্রধান রোগ ও পোকামাকড় ব্যবস্থাপনা (IPM)
            </h2>
            {crop.diseases.map((d: any) => (
              <div key={d.nameBn} className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs">
                {d.imageUrl && (
                  <img
                    src={d.imageUrl}
                    alt={d.nameBn}
                    className="h-20 w-24 shrink-0 rounded-lg border border-amber-200 object-cover"
                  />
                )}
                <div>
                  <p className="font-bold text-amber-950">{d.nameBn}</p>
                  <p className="mt-1 text-slate-700">লক্ষণ: {d.symptomsBn}</p>
                  <p className="mt-1 font-semibold text-emerald-900">প্রতিকার: {d.ipmBn}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'market-profit' && (
        <CropMarketProfitPanel
          cropSlug={crop.slug}
          cropNameBn={crop.nameBn}
          defaultArea={area}
          defaultUnit={unit}
        />
      )}

      {activeTab === 'rotation' && (
        <CropRotationPanel cropSlug={crop.slug} cropNameBn={crop.nameBn} />
      )}

      {activeTab === 'yield' && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5">
          <FaostatInsightsPanel
            cropNameBn={crop.nameBn}
            cropNameEn={crop.nameEn}
            faostatItem={crop.faostatItem}
            expectedYieldTonPerHa={crop.expectedYieldTonPerHa}
            historicalYields={crop.historicalYields}
          />
        </div>
      )}

      {cropEnv?.provenance && <ProvenanceBanner provenance={cropEnv.provenance} />}
    </div>
  );
}
