'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useState } from 'react';
import { AlertTriangle, CheckCircle2, CloudSun, Droplets, Sprout, Thermometer, Wind } from 'lucide-react';
import { LocationSelector } from '@/components/LocationSelector';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBnNumber } from '@/lib/api';
import { useAppSelector } from '@/redux/hook';
import { useGetWeatherQuery } from '@/redux/features/weather/weatherApi';
import { useGetCropsQuery } from '@/redux/features/crops/cropsApi';
import { useGetIrrigationRecommendationQuery } from '@/redux/features/notifications/notificationsApi';

export default function WeatherPage() {
  const location = useAppSelector((state) => state.location);
  const [irrCrop, setIrrCrop] = useState('potato');
  const [irrArea, setIrrArea] = useState('1');
  const { data: weatherEnv, isFetching: loading } = useGetWeatherQuery({
    upazilaId: location.upazilaId,
    lat: location.lat,
    lon: location.lon,
  });
  const { data: cropsEnv } = useGetCropsQuery();
  const { data: irrEnv } = useGetIrrigationRecommendationQuery({
    upazilaId: location.upazilaId,
    cropSlug: irrCrop,
    area: Number(irrArea) || 1,
    unit: 'bigha',
  });

  const w = weatherEnv?.data;
  const irr = irrEnv?.data;
  const crops = cropsEnv?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-emerald-950">
          কৃষি আবহাওয়া ও মাটির আর্দ্রতা ড্যাশবোর্ড
        </h1>
        <p className="text-sm text-slate-600">
          Open-Meteo থেকে সরাসরি বর্তমান আবহাওয়া, ১০ দিনের পূর্বাভাস (FORECAST) এবং বিগত ১০ দিনের ঐতিহাসিক তথ্য (ERA5-Land REANALYSIS) আলাদাভাবে প্রদর্শিত হচ্ছে।
        </p>
      </div>

      <LocationSelector />

      {weatherEnv?.provenance && <ProvenanceBanner provenance={weatherEnv.provenance} />}

      {loading && !w ? (
        <div className="h-64 animate-pulse rounded-2xl bg-emerald-100/70" />
      ) : (
        w && (
          <>
            {/* Farmer-Friendly Current Weather Hero */}
            <div
              className="rounded-[var(--radius-card)] p-5 text-white shadow-md sm:p-6"
              style={{
                background: 'linear-gradient(135deg, #0b6e4f 0%, #14532d 100%)',
              }}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-emerald-100">
                    {location.labelBn} • আজকের আবহাওয়া
                  </p>
                  <div className="mt-1 flex items-baseline gap-3">
                    <span className="text-4xl font-black tabular-nums sm:text-5xl">
                      {formatBnNumber(Math.round(w.current.temperatureC))}°C
                    </span>
                    <span className="text-lg font-bold text-emerald-100">
                      {w.farmerTodayGuide?.conditionBn || 'স্বাভাবিক আবহাওয়া'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-emerald-50">
                    অনুভূত তাপমাত্রা {formatBnNumber(Math.round(w.current.apparentTemperatureC ?? w.current.temperatureC))}°C • বৃষ্টির সম্ভাবনা{' '}
                    {formatBnNumber(w.forecastDaily?.[0]?.rainProbabilityPercent ?? 0)}%
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  <div className="rounded-xl bg-white/15 px-3 py-2 text-center backdrop-blur-sm">
                    <div className="text-[11px] text-emerald-100">আর্দ্রতা</div>
                    <div className="text-base font-extrabold tabular-nums">
                      {formatBnNumber(w.current.humidityPercent)}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/15 px-3 py-2 text-center backdrop-blur-sm">
                    <div className="text-[11px] text-emerald-100">বাতাস</div>
                    <div className="text-base font-extrabold tabular-nums">
                      {formatBnNumber(Math.round(w.current.windSpeedKmh))} কিমি/ঘ
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/15 px-3 py-2 text-center backdrop-blur-sm">
                    <div className="text-[11px] text-emerald-100">বৃষ্টি</div>
                    <div className="text-base font-extrabold tabular-nums">
                      {formatBnNumber(w.current.rainMm)} মিমি
                    </div>
                  </div>
                </div>
              </div>
              {w.farmerTodayGuide?.summaryTipBn && (
                <div className="mt-4 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white">
                  {w.farmerTodayGuide.summaryTipBn}
                </div>
              )}
            </div>

            {/* Farmer "What to Do Today" 3-Card Action Strip */}
            {w.farmerTodayGuide && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { title: 'স্প্রে (বালাইনাশক/ওষুধ)', item: w.farmerTodayGuide.canSpray },
                  { title: 'সেচ দেওয়া', item: w.farmerTodayGuide.canIrrigate },
                  { title: 'ফসল কাটা ও শুকানো', item: w.farmerTodayGuide.canHarvest },
                ].map(({ title, item }) => {
                  const isGood = item.status === 'GOOD';
                  const isWait = item.status === 'WAIT';
                  return (
                    <div
                      key={title}
                      className="rounded-[var(--radius-card)] border p-4 space-y-1"
                      style={{
                        background: isGood
                          ? 'var(--status-profit-bg)'
                          : isWait
                            ? 'var(--status-loss-bg)'
                            : 'var(--status-warning-bg)',
                        borderColor: isGood
                          ? 'var(--status-profit-border)'
                          : isWait
                            ? 'var(--status-loss-border)'
                            : 'var(--status-warning-border)',
                        color: isGood
                          ? 'var(--status-profit)'
                          : isWait
                            ? 'var(--status-loss)'
                            : 'var(--status-warning)',
                      }}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold opacity-85">
                        {isGood ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                        )}
                        {title}
                      </div>
                      <div className="text-base font-extrabold">{item.labelBn}</div>
                      <p className="text-xs text-[var(--ink-muted)]">{item.reasonBn}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Soil & Evapotranspiration Metrics */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Thermometer className="h-3.5 w-3.5" aria-hidden="true" /> তাপমাত্রা
                </p>
                <p className="mt-1 text-xl font-extrabold tabular-nums">{formatBnNumber(w.current.temperatureC)}°C</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <p className="text-xs text-slate-500">আপেক্ষিক আর্দ্রতা</p>
                <p className="mt-1 text-xl font-extrabold">{formatBnNumber(w.current.humidityPercent)}%</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Wind className="h-3.5 w-3.5" aria-hidden="true" /> বাতাসের গতি
                </p>
                <p className="mt-1 text-xl font-extrabold">{formatBnNumber(w.current.windSpeedKmh)} কিমি/ঘ</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5" aria-hidden="true" /> মাটির আর্দ্রতা (০-৭ সেমি)
                </p>
                <p className="mt-1 text-xl font-extrabold">
                  {w.current.soilMoisture0to7cm !== null
                    ? `${formatBnNumber((w.current.soilMoisture0to7cm * 100).toFixed(1))}%`
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <p className="text-xs text-slate-500">মাটির তাপমাত্রা (০-৭ সেমি)</p>
                <p className="mt-1 text-xl font-extrabold">
                  {w.current.soilTemp0to7cm !== null ? `${formatBnNumber(w.current.soilTemp0to7cm)}°C` : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <CloudSun className="h-3.5 w-3.5" aria-hidden="true" /> বাষ্পীভবন (ET₀)
                </p>
                <p className="mt-1 text-xl font-extrabold">
                  {w.current.et0HourlyMm !== null ? `${formatBnNumber(w.current.et0HourlyMm)} মিমি` : '—'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                <h2 className="mb-3 font-bold text-emerald-950">
                  আগামী ১০ দিনের তাপমাত্রা পূর্বাভাস (FORECAST °C)
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={w.forecastDaily}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="tempMaxC" stroke="#b45309" fill="#fde68a" name="সর্বোচ্চ °C" />
                      <Area type="monotone" dataKey="tempMinC" stroke="#0369a1" fill="#bae6fd" name="সর্বনিম্ন °C" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                <h2 className="mb-3 font-bold text-emerald-950">
                  আগামী ১০ দিনের সম্ভাব্য বৃষ্টিপাত ও ET₀ (মিমি)
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={w.forecastDaily}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="precipitationMm" fill="#0284c7" name="বৃষ্টি (মিমি)" />
                      <Bar dataKey="et0DailyMm" fill="#15803d" name="ET₀ (মিমি)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-extrabold text-emerald-950">
                বিগত ১০ দিনের ঐতিহাসিক আবহাওয়া (ERA5-Land REANALYSIS — স্টেশন পর্যবেক্ষণ নয়)
              </h2>
              <div tabIndex={0} role="region" aria-labelledby="hist-weather-cap" className="krishi-table-wrap">
                <table className="krishi-table text-sm">
                  <caption id="hist-weather-cap" className="sr-only">
                    Historical 10 days weather from Open-Meteo ERA5-Land Reanalysis
                  </caption>
                  <thead>
                    <tr>
                      <th>তারিখ</th>
                      <th>সর্বোচ্চ (°C)</th>
                      <th>সর্বনিম্ন (°C)</th>
                      <th>বৃষ্টি (মিমি)</th>
                      <th>বাষ্পীভবন ET₀</th>
                      <th>ডাটা ধরন</th>
                    </tr>
                  </thead>
                  <tbody>
                    {w.historicalDaily.map((row: any) => (
                      <tr key={row.date}>
                        <th scope="row" className="font-semibold">{row.date}</th>
                        <td>{formatBnNumber(row.tempMaxC)}°C</td>
                        <td>{formatBnNumber(row.tempMinC)}°C</td>
                        <td>{formatBnNumber(row.precipitationMm)} মিমি</td>
                        <td>{row.et0DailyMm !== null ? `${formatBnNumber(row.et0DailyMm)} মিমি` : '—'}</td>
                        <td>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                            {row.measurementType}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Irrigation & Water Management Advisor */}
            <section className="rounded-2xl border border-sky-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-emerald-950">
                    <Sprout className="h-5 w-5 text-sky-600" aria-hidden="true" />
                    স্মার্ট সেচ ও পানি ব্যবস্থাপনা পরামর্শ
                  </h2>
                  <p className="text-xs text-slate-600">
                    মাটির আর্দ্রতা, বাষ্পীভবন (ET₀) এবং আগামী ৩ দিনের বৃষ্টির পূর্বাভাস অনুযায়ী সেচের সিদ্ধান্ত
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-48">
                    <SearchableSelect
                      value={irrCrop}
                      onChange={setIrrCrop}
                      placeholder="ফসল বাছাই..."
                      searchPlaceholder="ধান, আলু..."
                      ariaLabel="সেচ পরামর্শের ফসল"
                      options={crops.map((c: any) => ({
                        value: c.slug,
                        label: c.nameBn,
                        sublabel: c.nameEn,
                        imageUrl: c.imageUrl,
                      }))}
                    />
                  </div>
                  <Input
                    type="number"
                    min="0.1"
                    step="0.5"
                    value={irrArea}
                    onChange={(e) => setIrrArea(e.target.value)}
                    className="w-24 font-bold tabular-nums"
                  />
                  <span className="text-xs font-bold text-slate-600">বিঘা</span>
                </div>
              </div>
              {irr && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className={`rounded-xl border p-4 ${irr.irrigationNeededNow ? 'border-amber-300 bg-amber-50' : 'border-emerald-200 bg-emerald-50/70'}`}>
                    <p className="text-xs font-bold text-slate-600">সেচের অবস্থা</p>
                    <p className="mt-1 text-base font-extrabold text-emerald-950">{irr.urgencyBn}</p>
                    <p className="mt-1 text-xs text-slate-700">{irr.recommendationBn}</p>
                  </div>
                  <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-1">
                    <p className="text-xs font-bold text-slate-600">পানির হিসাব ও পদ্ধতি</p>
                    <p className="text-sm font-extrabold text-sky-900">
                      গভীরতা: {formatBnNumber(irr.recommendedDepthMm)} মিমি (~{formatBnNumber(irr.estimatedLiters)} লিটার)
                    </p>
                    <p className="text-xs text-slate-700">{irr.methodBn}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                    <p className="text-xs font-bold text-slate-600">নিষ্কাশন ও পরবর্তী পর্যবেক্ষণ</p>
                    <p className="text-xs text-slate-700">{irr.drainagePrecautionBn}</p>
                    <p className="mt-1 text-xs font-bold text-emerald-800">
                      পরবর্তী যাচাই: {irr.nextReviewDate}
                    </p>
                  </div>
                </div>
              )}
            </section>
          </>
        )
      )}
    </div>
  );
}
