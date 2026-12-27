'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Calculator,
  CheckCircle2,
  Info,
  Send,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBdt, formatBnNumber } from '@/lib/api';
import {
  useGetCropPriceInsightsQuery,
  useSubmitFarmerPriceReportMutation,
} from '@/redux/features/marketYield/marketYieldApi';

const LAND_UNIT_TO_HA: Record<'decimal' | 'bigha' | 'acre' | 'hectare', { labelBn: string; ha: number }> = {
  decimal: { labelBn: 'শতক', ha: 0.00404686 },
  bigha: { labelBn: 'বিঘা (৩৩ শতক)', ha: 0.133546 },
  acre: { labelBn: 'একর (১০০ শতক)', ha: 0.404686 },
  hectare: { labelBn: 'হেক্টর', ha: 1 },
};

const COST_LABELS: { key: keyof CostState; labelBn: string }[] = [
  { key: 'seedBdt', labelBn: 'বীজ' },
  { key: 'landPrepBdt', labelBn: 'জমি তৈরি / চাষ' },
  { key: 'fertilizerBdt', labelBn: 'সার' },
  { key: 'pesticideBdt', labelBn: 'বালাইনাশক / ওষুধ' },
  { key: 'irrigationBdt', labelBn: 'সেচ' },
  { key: 'laborBdt', labelBn: 'শ্রমিক' },
  { key: 'otherBdt', labelBn: 'অন্যান্য (পরিবহন/ভাড়া)' },
];

type CostState = {
  seedBdt: number;
  landPrepBdt: number;
  fertilizerBdt: number;
  pesticideBdt: number;
  irrigationBdt: number;
  laborBdt: number;
  otherBdt: number;
};

interface CropMarketProfitPanelProps {
  cropSlug: string;
  cropNameBn: string;
  defaultArea?: string;
  defaultUnit?: 'bigha' | 'decimal' | 'acre' | 'hectare';
}

export function CropMarketProfitPanel({
  cropSlug,
  cropNameBn,
  defaultArea = '1',
  defaultUnit = 'bigha',
}: CropMarketProfitPanelProps) {
  const { data: env, isLoading, isError } = useGetCropPriceInsightsQuery(cropSlug);
  const [submitReport, { isLoading: submittingReport }] = useSubmitFarmerPriceReportMutation();

  const [priceUnit, setPriceUnit] = useState<'kg' | 'maund'>('maund');
  const [areaStr, setAreaStr] = useState(defaultArea);
  const [landUnit, setLandUnit] = useState<'bigha' | 'decimal' | 'acre' | 'hectare'>(defaultUnit);
  const [customCostsPerHa, setCustomCostsPerHa] = useState<Partial<CostState>>({});
  const [customSellingPriceKg, setCustomSellingPriceKg] = useState<string>('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportForm, setReportForm] = useState({
    farmerName: '',
    districtBn: '',
    marketName: '',
    pricePerUnit: '',
    quantityKg: '',
    season: 'Year-round',
  });
  const [reportFeedback, setReportFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const insights = env?.data;
  const priceHistory: any[] = insights?.priceHistory || [];
  const forecast = insights?.forecast;
  const costTemplate = insights?.costTemplate;

  const mult = priceUnit === 'maund' ? 40 : 1;
  const unitLabel = priceUnit === 'maund' ? 'টাকা/মণ (৪০ কেজি)' : 'টাকা/কেজি';
  const unitShort = priceUnit === 'maund' ? 'মণ' : 'কেজি';

  const chartData = useMemo(
    () =>
      priceHistory.map((row) => ({
        year: `${row.year}`,
        সর্বনিম্ন: Number((Number(row.minPriceBdtPerKg) * mult).toFixed(0)),
        গড়: Number((Number(row.avgPriceBdtPerKg) * mult).toFixed(0)),
        সর্বোচ্চ: Number((Number(row.maxPriceBdtPerKg) * mult).toFixed(0)),
      })),
    [priceHistory, mult],
  );

  // Interactive Calculator Values
  const areaNum = Math.max(0.1, Number(areaStr) || 1);
  const hectares = areaNum * LAND_UNIT_TO_HA[landUnit].ha;

  const activeCostsPerHa: CostState = {
    seedBdt: customCostsPerHa.seedBdt ?? costTemplate?.seedBdt ?? 0,
    landPrepBdt: customCostsPerHa.landPrepBdt ?? costTemplate?.landPrepBdt ?? 0,
    fertilizerBdt: customCostsPerHa.fertilizerBdt ?? costTemplate?.fertilizerBdt ?? 0,
    pesticideBdt: customCostsPerHa.pesticideBdt ?? costTemplate?.pesticideBdt ?? 0,
    irrigationBdt: customCostsPerHa.irrigationBdt ?? costTemplate?.irrigationBdt ?? 0,
    laborBdt: customCostsPerHa.laborBdt ?? costTemplate?.laborBdt ?? 0,
    otherBdt: customCostsPerHa.otherBdt ?? costTemplate?.otherBdt ?? 0,
  };

  const totalCostBdt = Math.round(
    (activeCostsPerHa.seedBdt +
      activeCostsPerHa.landPrepBdt +
      activeCostsPerHa.fertilizerBdt +
      activeCostsPerHa.pesticideBdt +
      activeCostsPerHa.irrigationBdt +
      activeCostsPerHa.laborBdt +
      activeCostsPerHa.otherBdt) *
      hectares,
  );

  const defaultYieldKg = Math.round((insights?.defaultYieldTonPerHa || 3) * 1000 * hectares);
  const expectedPriceKg =
    customSellingPriceKg.trim() !== '' && Number(customSellingPriceKg) > 0
      ? Number(customSellingPriceKg) / mult
      : forecast?.expectedPriceBdtPerKg || 0;
  const lowPriceKg = forecast?.lowPriceBdtPerKg || expectedPriceKg * 0.85;
  const highPriceKg = forecast?.highPriceBdtPerKg || expectedPriceKg * 1.15;

  const breakEvenPerKg = defaultYieldKg > 0 ? totalCostBdt / defaultYieldKg : 0;

  const scenarios = [
    {
      id: 'low',
      titleBn: 'কম দাম হলে (ঝুঁকিপূর্ণ)',
      subtitleBn: 'দাম ও ফলন কম হলে',
      priceKg: lowPriceKg,
      yieldKg: Math.round(defaultYieldKg * 0.9),
      bg: 'var(--status-warning-bg)',
      border: 'var(--status-warning-border)',
      color: 'var(--status-warning)',
    },
    {
      id: 'expected',
      titleBn: 'সম্ভাব্য গড় অবস্থা',
      subtitleBn: 'স্বাভাবিক ফলন ও বাজারদরে',
      priceKg: expectedPriceKg,
      yieldKg: defaultYieldKg,
      bg: 'var(--status-profit-bg)',
      border: 'var(--status-profit-border)',
      color: 'var(--status-profit)',
    },
    {
      id: 'high',
      titleBn: 'ভালো বাজার হলে (সেরা)',
      subtitleBn: 'ভালো দাম পেলে',
      priceKg: highPriceKg,
      yieldKg: Math.round(defaultYieldKg * 1.08),
      bg: 'var(--status-info-bg)',
      border: 'var(--status-info-border)',
      color: 'var(--status-info)',
    },
  ].map((s) => {
    const revenue = Math.round(s.yieldKg * s.priceKg);
    const profit = revenue - totalCostBdt;
    const roi = totalCostBdt > 0 ? Number(((profit / totalCostBdt) * 100).toFixed(1)) : 0;
    return { ...s, revenue, profit, roi };
  });

  const expectedScenario = scenarios[1];
  const lowScenario = scenarios[0];

  const verdict =
    lowScenario.profit > 0 && expectedScenario.roi >= 20
      ? {
          bg: 'var(--status-profit-bg)',
          border: 'var(--status-profit-border)',
          color: 'var(--status-profit)',
          icon: <CheckCircle2 className="h-5 w-5 shrink-0" />,
          labelBn: 'আপনার জন্য লাভজনক — কম ঝুঁকি',
          descBn: `দাম কম থাকলেও আনুমানিক লাভ হতে পারে ${formatBdt(lowScenario.profit)}।`,
        }
      : expectedScenario.profit > 0
        ? {
            bg: 'var(--status-warning-bg)',
            border: 'var(--status-warning-border)',
            color: 'var(--status-warning)',
            icon: <AlertTriangle className="h-5 w-5 shrink-0" />,
            labelBn: 'লাভ হতে পারে — মাঝারি ঝুঁকি',
            descBn: `অন্তত ${formatBdt(Math.round(breakEvenPerKg * mult))}/${unitShort} দামে বিক্রি করতে হবে, না হলে লস হবে।`,
          }
        : {
            bg: 'var(--status-loss-bg)',
            border: 'var(--status-loss-border)',
            color: 'var(--status-loss)',
            icon: <TrendingDown className="h-5 w-5 shrink-0" />,
            labelBn: 'সতর্ক থাকুন — লসের ঝুঁকি বেশি',
            descBn: `এই খরচে বিক্রি থেকে লাভ আসছে না। খরচ কমান বা ভালো বাজারদর যাচাই করুন।`,
          };

  const handleCostChange = (key: keyof CostState, rawValForSelectedArea: string) => {
    const num = Math.max(0, Number(rawValForSelectedArea) || 0);
    setCustomCostsPerHa((prev) => ({
      ...prev,
      [key]: Math.round(num / Math.max(0.001, hectares)),
    }));
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportFeedback(null);
    const priceEntered = Number(reportForm.pricePerUnit);
    if (!priceEntered || priceEntered <= 0) {
      setReportFeedback({ ok: false, msg: 'সঠিক বিক্রয়মূল্য লিখুন।' });
      return;
    }
    try {
      const priceBdtPerKg = priceUnit === 'maund' ? priceEntered / 40 : priceEntered;
      const res = await submitReport({
        slug: cropSlug,
        body: {
          farmerName: reportForm.farmerName || 'কৃষক বন্ধু',
          districtBn: reportForm.districtBn,
          marketName: reportForm.marketName || 'স্থানীয় বাজার',
          priceBdtPerKg: Number(priceBdtPerKg.toFixed(2)),
          quantityKg: Number(reportForm.quantityKg) || 0,
          season: reportForm.season,
        },
      }).unwrap();
      setReportFeedback({ ok: true, msg: res?.messageBn || 'ধন্যবাদ! তথ্য জমা হয়েছে।' });
      setReportForm({ farmerName: '', districtBn: '', marketName: '', pricePerUnit: '', quantityKg: '', season: 'Year-round' });
    } catch (err: any) {
      setReportFeedback({
        ok: false,
        msg: err?.data?.message || 'তথ্য জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="krishi-card p-6 animate-pulse space-y-4">
        <div className="h-6 w-1/3 rounded bg-[#dceae1]" />
        <div className="h-24 rounded bg-[#eef5f0]" />
        <div className="h-64 rounded bg-[#eef5f0]" />
      </div>
    );
  }

  if (isError || !insights) {
    return (
      <div className="krishi-card p-6 text-center text-[#991b1b]">
        বাজারদর ও লাভের তথ্য লোড করা যায়নি। পরে আবার চেষ্টা করুন।
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Kg/Maund Switch */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--ink)] sm:text-2xl">
            {cropNameBn}: ৩ বছরের বাজারদর, সম্ভাব্য দাম ও লাভের হিসাব
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            কৃষকের বোঝার সুবিধার্থে কেজি ও মণ (৪০ কেজি) দুই এককেই হিসাব দেখুন।
          </p>
        </div>

        <div
          className="inline-flex rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--surface-muted)] p-1 self-start"
          role="group"
          aria-label="দামের একক নির্বাচন করুন"
        >
          <button
            type="button"
            onClick={() => {
              setPriceUnit('maund');
              setCustomSellingPriceKg('');
            }}
            className={`rounded-[var(--radius-pill)] px-4 py-2 text-sm font-bold transition ${
              priceUnit === 'maund'
                ? 'bg-[var(--brand)] text-white shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            প্রতি মণ (৪০ কেজি)
          </button>
          <button
            type="button"
            onClick={() => {
              setPriceUnit('kg');
              setCustomSellingPriceKg('');
            }}
            className={`rounded-[var(--radius-pill)] px-4 py-2 text-sm font-bold transition ${
              priceUnit === 'kg'
                ? 'bg-[var(--brand)] text-white shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            প্রতি কেজি
          </button>
        </div>
      </div>

      {/* Honest Data Provenance Banner */}
      {env?.provenance && <ProvenanceBanner provenance={env.provenance} />}

      {/* Farmer One-Glance Verdict Card */}
      <div
        className="flex flex-col gap-3 rounded-[var(--radius-card)] border p-4 sm:flex-row sm:items-center sm:justify-between"
        style={{ background: verdict.bg, borderColor: verdict.border, color: verdict.color }}
      >
        <div className="flex items-start gap-3">
          {verdict.icon}
          <div>
            <div className="text-base font-extrabold sm:text-lg">{verdict.labelBn}</div>
            <p className="text-sm opacity-90">{verdict.descBn}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border px-3 py-1 text-xs font-bold bg-white/80"
            style={{ borderColor: verdict.border }}
          >
            <BadgeCheck className="h-3.5 w-3.5" />
            নির্ভরযোগ্যতা: {forecast?.confidenceLabelBn}
          </span>
        </div>
      </div>

      {/* 3-Card Probability Price Forecast Band */}
      <div className="krishi-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[var(--brand)]" />
              এই বছর চাষ করলে সম্ভাব্য বাজারদর ({unitLabel})
            </h3>
            <p className="text-xs text-[var(--ink-muted)]">{forecast?.basisNoteBn}</p>
          </div>
          {typeof forecast?.trendPercent === 'number' && (
            <span
              className="rounded-[var(--radius-pill)] px-3 py-1 text-xs font-bold tabular-nums"
              style={{
                background: forecast.trendPercent >= 0 ? 'var(--status-profit-bg)' : 'var(--status-loss-bg)',
                color: forecast.trendPercent >= 0 ? 'var(--status-profit)' : 'var(--status-loss)',
              }}
            >
              ৩ বছরের প্রবণতা: {forecast.trendPercent >= 0 ? '+' : ''}
              {formatBnNumber(forecast.trendPercent)}%
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div
            className="rounded-[var(--radius-control)] border p-4"
            style={{ background: 'var(--status-warning-bg)', borderColor: 'var(--status-warning-border)' }}
          >
            <div className="text-xs font-bold text-[var(--status-warning)]">কম বাজার হলে (সতর্ক সীমা)</div>
            <div className="mt-1 text-2xl font-black text-[var(--ink)] tabular-nums">
              {formatBdt(Math.round(lowPriceKg * mult))}
            </div>
            <div className="text-xs text-[var(--ink-muted)]">প্রতি {unitShort}</div>
          </div>

          <div
            className="rounded-[var(--radius-control)] border-2 p-4"
            style={{ background: 'var(--status-profit-bg)', borderColor: 'var(--brand)' }}
          >
            <div className="text-xs font-bold text-[var(--status-profit)]">সম্ভাব্য গড় বিক্রয়মূল্য</div>
            <div className="mt-1 text-3xl font-black text-[var(--brand-dark)] tabular-nums">
              {formatBdt(Math.round((forecast?.expectedPriceBdtPerKg || 0) * mult))}
            </div>
            <div className="text-xs text-[var(--status-profit)] font-semibold">প্রতি {unitShort} (গ্যারান্টি নয়)</div>
          </div>

          <div
            className="rounded-[var(--radius-control)] border p-4"
            style={{ background: 'var(--status-info-bg)', borderColor: 'var(--status-info-border)' }}
          >
            <div className="text-xs font-bold text-[var(--status-info)]">ভালো বাজার হলে (সর্বোচ্চ সম্ভাবনা)</div>
            <div className="mt-1 text-2xl font-black text-[var(--ink)] tabular-nums">
              {formatBdt(Math.round(highPriceKg * mult))}
            </div>
            <div className="text-xs text-[var(--ink-muted)]">প্রতি {unitShort}</div>
          </div>
        </div>
      </div>

      {/* 3-Year Price History Chart + Table */}
      <div className="krishi-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold text-[var(--ink)]">
            গত ৩ বছরের বিক্রয়মূল্য ({unitLabel})
          </h3>
          {insights.usingBaselineReference && (
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] bg-[var(--status-warning-bg)] px-3 py-1 text-xs font-bold text-[var(--status-warning)]">
              <Info className="h-3.5 w-3.5" /> রেফারেন্স বেসলাইন (DAM অফিসিয়াল CSV আপডেট অপেক্ষমাণ)
            </span>
          )}
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2ece5" />
              <XAxis dataKey="year" tick={{ fill: '#0f2417', fontSize: 13 }} />
              <YAxis tick={{ fill: '#435c4c', fontSize: 12 }} />
              <Tooltip
                formatter={(value: any) => [`৳${formatBnNumber(value)} / ${unitShort}`, '']}
                contentStyle={{ borderRadius: 12, border: '1px solid #d4e3d9' }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="সর্বনিম্ন" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="গড়" fill="#15803d" radius={[6, 6, 0, 0]} />
              <Bar dataKey="সর্বোচ্চ" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="krishi-table-wrap">
          <table className="krishi-table text-sm">
            <thead>
              <tr>
                <th>বছর ও মৌসুম</th>
                <th>এলাকা</th>
                <th>সর্বনিম্ন</th>
                <th>গড় দাম</th>
                <th>সর্বোচ্চ</th>
                <th>তথ্য উৎস ও যাচাই</th>
              </tr>
            </thead>
            <tbody>
              {priceHistory.map((row: any) => (
                <tr key={row._id || `${row.year}-${row.season}`}>
                  <td className="font-bold text-[var(--ink)]">
                    {formatBnNumber(row.year)} ({row.season})
                  </td>
                  <td className="text-[var(--ink-muted)]">{row.region}</td>
                  <td className="tabular-nums">{formatBdt(Math.round(row.minPriceBdtPerKg * mult))}</td>
                  <td className="tabular-nums font-bold text-[var(--brand-dark)]">
                    {formatBdt(Math.round(row.avgPriceBdtPerKg * mult))}
                  </td>
                  <td className="tabular-nums">{formatBdt(Math.round(row.maxPriceBdtPerKg * mult))}</td>
                  <td>
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold"
                      style={{
                        background:
                          row.verifiedStatus === 'VERIFIED_OFFICIAL'
                            ? 'var(--status-profit-bg)'
                            : row.verifiedStatus === 'FARMER_VERIFIED'
                              ? 'var(--status-info-bg)'
                              : 'var(--status-warning-bg)',
                        color:
                          row.verifiedStatus === 'VERIFIED_OFFICIAL'
                            ? 'var(--status-profit)'
                            : row.verifiedStatus === 'FARMER_VERIFIED'
                              ? 'var(--status-info)'
                              : 'var(--status-warning)',
                      }}
                    >
                      {row.verifiedStatus === 'VERIFIED_OFFICIAL'
                        ? 'অফিসিয়াল ভেরিফায়েড'
                        : row.verifiedStatus === 'FARMER_VERIFIED'
                          ? 'কৃষক ভেরিফায়েড'
                          : 'রেফারেন্স বেসলাইন'}
                    </span>
                    <div className="mt-1 text-xs text-[var(--ink-muted)]">{row.sourceName}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Cost & Profit Calculator */}
      <div className="krishi-card p-5 space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
              <Calculator className="h-5 w-5 text-[var(--brand)]" />
              খরচ ও লাভ ক্যালকুলেটর (নিজের হিসাব বদলে দেখুন)
            </h3>
            <p className="text-xs text-[var(--ink-muted)]">
              জমির পরিমাণ ও আপনার এলাকার খরচ লিখলেই সাথে সাথে মোট খরচ, ব্রেক-ইভেন দাম ও সম্ভাব্য লাভ দেখাবে।
            </p>
          </div>
        </div>

        {/* Land Size + Target Price Controls */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm font-semibold text-[var(--ink)]">
            <span>জমির পরিমাণ</span>
            <input
              type="number"
              min="0.1"
              step="0.5"
              value={areaStr}
              onChange={(e) => setAreaStr(e.target.value)}
              className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-3 py-2 tabular-nums"
            />
          </label>

          <label className="space-y-1.5 text-sm font-semibold text-[var(--ink)]">
            <span>জমির একক</span>
            <SearchableSelect
              value={landUnit}
              onChange={(val) => setLandUnit(val as any)}
              placeholder="একক বাছাই..."
              searchPlaceholder="বিঘা, শতক, একর..."
              options={Object.entries(LAND_UNIT_TO_HA).map(([k, v]) => ({
                value: k,
                label: v.labelBn,
              }))}
            />
          </label>

          <label className="space-y-1 text-sm font-semibold text-[var(--ink)]">
            <span>নিজের প্রত্যাশিত দাম ({unitLabel})</span>
            <input
              type="number"
              min="0"
              placeholder={`${Math.round((forecast?.expectedPriceBdtPerKg || 0) * mult)}`}
              value={customSellingPriceKg}
              onChange={(e) => setCustomSellingPriceKg(e.target.value)}
              className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-3 py-2 tabular-nums"
            />
          </label>
        </div>

        {/* Editable Cost Grid */}
        <div className="rounded-[var(--radius-control)] bg-[var(--surface-muted)] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[var(--ink)]">
              চাষের খরচ ({formatBnNumber(areaNum)} {LAND_UNIT_TO_HA[landUnit].labelBn} অনুযায়ী টাকা)
            </span>
            <button
              type="button"
              onClick={() => setCustomCostsPerHa({})}
              className="text-xs font-bold text-[var(--brand)] underline"
            >
              ডিফল্ট খরচে ফিরিয়ে নিন
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {COST_LABELS.map(({ key, labelBn }) => (
              <label key={key} className="space-y-1 text-xs font-semibold text-[var(--ink-muted)]">
                <span>{labelBn}</span>
                <input
                  type="number"
                  min="0"
                  value={Math.round(activeCostsPerHa[key] * hectares)}
                  onChange={(e) => handleCostChange(key, e.target.value)}
                  className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-3 py-2 text-sm text-[var(--ink)] tabular-nums"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="krishi-card-muted p-4">
            <div className="text-xs font-bold text-[var(--ink-muted)]">মোট আনুমানিক খরচ</div>
            <div className="mt-1 text-2xl font-black text-[var(--ink)] tabular-nums">
              {formatBdt(totalCostBdt)}
            </div>
          </div>
          <div className="krishi-card-muted p-4">
            <div className="text-xs font-bold text-[var(--ink-muted)]">আনুমানিক মোট ফলন</div>
            <div className="mt-1 text-2xl font-black text-[var(--ink)] tabular-nums">
              {formatBnNumber(Number((defaultYieldKg / 40).toFixed(1)))} মণ
            </div>
            <div className="text-xs text-[var(--ink-muted)]">{formatBnNumber(defaultYieldKg)} কেজি</div>
          </div>
          <div
            className="rounded-[var(--radius-card)] border p-4"
            style={{ background: 'var(--accent-amber-soft)', borderColor: 'var(--status-warning-border)' }}
          >
            <div className="text-xs font-bold text-[var(--accent-amber)]">ব্রেক-ইভেন দাম (লস এড়াতে ন্যূনতম)</div>
            <div className="mt-1 text-2xl font-black text-[var(--status-warning)] tabular-nums">
              {formatBdt(Math.round(breakEvenPerKg * mult))} / {unitShort}
            </div>
          </div>
        </div>

        {/* 3 Profit Scenarios */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {scenarios.map((s) => (
            <div
              key={s.id}
              className="rounded-[var(--radius-card)] border p-4 space-y-1.5"
              style={{ background: s.bg, borderColor: s.border }}
            >
              <div className="text-sm font-extrabold" style={{ color: s.color }}>
                {s.titleBn}
              </div>
              <div className="text-xs text-[var(--ink-muted)]">
                বিক্রি: {formatBdt(Math.round(s.priceKg * mult))}/{unitShort} • আয়: {formatBdt(s.revenue)}
              </div>
              <div
                className="text-2xl font-black tabular-nums pt-1"
                style={{ color: s.profit >= 0 ? 'var(--status-profit)' : 'var(--status-loss)' }}
              >
                {s.profit >= 0 ? 'লাভ: ' : 'ক্ষতি: '}
                {formatBdt(Math.abs(s.profit))}
              </div>
              <div className="text-xs font-bold tabular-nums" style={{ color: s.color }}>
                ROI: {s.roi >= 0 ? '+' : ''}
                {formatBnNumber(s.roi)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Farmer Real Price Report Contribution */}
      <div className="krishi-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[var(--ink)]">
              আপনি কি এই ফসল বিক্রি করেছেন? আসল দাম জানান!
            </h3>
            <p className="text-xs text-[var(--ink-muted)]">
              আপনার দেওয়া দাম অ্যাডমিন যাচাই করে যুক্ত করলে অন্য কৃষকরা আরও সঠিক হিসাব পাবেন।
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReportOpen((v) => !v)}
            className="rounded-[var(--radius-pill)] bg-[var(--brand)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--brand-dark)]"
          >
            {reportOpen ? 'বন্ধ করুন' : 'বিক্রয়মূল্য জানান'}
          </button>
        </div>

        {reportOpen && (
          <form onSubmit={handleReportSubmit} className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            <input
              type="text"
              placeholder="আপনার নাম (ঐচ্ছিক)"
              value={reportForm.farmerName}
              onChange={(e) => setReportForm((p) => ({ ...p, farmerName: e.target.value }))}
              className="rounded-[var(--radius-control)] border border-[var(--border)] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="জেলার নাম (যেমন: বগুড়া) *"
              value={reportForm.districtBn}
              onChange={(e) => setReportForm((p) => ({ ...p, districtBn: e.target.value }))}
              className="rounded-[var(--radius-control)] border border-[var(--border)] px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="হাট/বাজারের নাম"
              value={reportForm.marketName}
              onChange={(e) => setReportForm((p) => ({ ...p, marketName: e.target.value }))}
              className="rounded-[var(--radius-control)] border border-[var(--border)] px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              min="1"
              step="0.5"
              placeholder={`বিক্রয়মূল্য (${unitLabel}) *`}
              value={reportForm.pricePerUnit}
              onChange={(e) => setReportForm((p) => ({ ...p, pricePerUnit: e.target.value }))}
              className="rounded-[var(--radius-control)] border border-[var(--border)] px-3 py-2 text-sm tabular-nums"
            />
            <input
              type="number"
              min="0"
              placeholder="পরিমাণ (কেজি, ঐচ্ছিক)"
              value={reportForm.quantityKg}
              onChange={(e) => setReportForm((p) => ({ ...p, quantityKg: e.target.value }))}
              className="rounded-[var(--radius-control)] border border-[var(--border)] px-3 py-2 text-sm tabular-nums"
            />
            <button
              type="submit"
              disabled={submittingReport}
              className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--brand-dark)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submittingReport ? 'জমা হচ্ছে...' : 'যাচাইয়ের জন্য পাঠান'}
            </button>
          </form>
        )}

        {reportFeedback && (
          <p
            className="text-sm font-semibold"
            style={{ color: reportFeedback.ok ? 'var(--status-profit)' : 'var(--status-loss)' }}
          >
            {reportFeedback.msg}
          </p>
        )}
      </div>
    </div>
  );
}
