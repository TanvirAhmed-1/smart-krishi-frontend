'use client';

import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calculator, TrendingUp } from 'lucide-react';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBdt, formatBnNumber } from '@/lib/api';
import { useGetCropsQuery } from '@/redux/features/crops/cropsApi';
import {
  useCalculateProfitMutation,
  useGetMarketPricesQuery,
  useGetYieldsQuery,
} from '@/redux/features/marketYield/marketYieldApi';

export default function MarketProfitPage() {
  const { data: yieldEnv } = useGetYieldsQuery();
  const { data: marketEnv } = useGetMarketPricesQuery();
  const { data: cropsEnv } = useGetCropsQuery();
  const [calculateProfit, { data: profitEnv }] = useCalculateProfitMutation();

  const [selectedItem, setSelectedItem] = useState('Rice');
  const [cropSlug, setCropSlug] = useState('boro-rice');
  const [area, setArea] = useState('1');
  const [unit, setUnit] = useState<'bigha' | 'decimal' | 'acre' | 'hectare'>('bigha');
  const [harvestTiming, setHarvestTiming] = useState<'peak' | 'normal' | 'early' | 'stored'>('peak');
  const [sellingPrice, setSellingPrice] = useState('');

  const crops = cropsEnv?.data ?? [];

  const runProfit = () => {
    calculateProfit({
      cropSlug,
      area: Number(area) || 1,
      unit,
      harvestTiming,
      sellingPriceBdtPerKg: sellingPrice ? Number(sellingPrice) : undefined,
    });
  };

  useEffect(() => {
    runProfit();
  }, [cropSlug, unit, harvestTiming]);

  const allYields = yieldEnv?.data ?? [];
  const faoItems = Array.from(new Set(allYields.map((r) => r.item)));
  const filteredYields = allYields.filter((r) => r.item === selectedItem);

  const cropOptions = crops.map((c) => ({
    value: c.slug,
    label: `${c.nameBn} (${c.nameEn})`,
    sublabel: c.categoryBn,
    searchText: `${c.nameBn} ${c.nameEn} ${c.scientificName || ''}`,
    imageUrl: c.imageUrl,
  }));

  const unitOptions = [
    { value: 'bigha', label: 'বিঘা (৩৩ শতক)' },
    { value: 'decimal', label: 'শতক' },
    { value: 'acre', label: 'একর (১০০ শতক)' },
    { value: 'hectare', label: 'হেক্টর' },
  ];

  const timingOptions = [
    { value: 'peak', label: 'ভরা মৌসুম (দাম কম থাকে)', sublabel: 'গড় দামের ~৭৮% খামারদর' },
    { value: 'normal', label: 'স্বাভাবিক সময়', sublabel: 'গড় দামের ~৯০% খামারদর' },
    { value: 'early', label: 'আগাম / অফ-সিজন (দাম বেশি)', sublabel: 'গড় দামের ~১৩৫% খামারদর' },
    { value: 'stored', label: 'সংরক্ষিত / দেরিতে', sublabel: 'গড় দামের ~১২০% (ভাড়া আলাদা)' },
  ];

  const faoOptions = faoItems.map((it) => ({
    value: String(it),
    label: String(it),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-emerald-950">
          FAOSTAT ঐতিহাসিক ফলন, বাজারদর ও লাভ-ক্ষতি ক্যালকুলেটর
        </h1>
        <p className="text-sm text-slate-600">
          আসল FAOSTAT বাংলাদেশ জাতীয় ফলন (২০১৮–২০২৪), DAM বাজারদরের সীমাবদ্ধতা বিবরণী এবং শতক/বিঘা/একর/হেক্টর ভিত্তিক লাভ ও ব্রেক-ইভেন হিসাব।
        </p>
      </div>

      <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 font-extrabold text-emerald-950">
          <Calculator className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2>ফসলের লাভ ও ব্রেক-ইভেন (Break-Even) ক্যালকুলেটর</h2>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runProfit();
          }}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12"
        >
          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="p-crop" className="mb-1.5 block text-xs font-semibold text-slate-700">
              ফসল (সার্চ করে বাছাই করুন)
            </label>
            <SearchableSelect
              id="p-crop"
              options={cropOptions}
              value={cropSlug}
              onChange={setCropSlug}
              placeholder="ফসল নির্বাচন করুন..."
              searchPlaceholder="ধান, আলু, Potato..."
              ariaLabel="ফসল নির্বাচন করুন"
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="p-area" className="mb-1.5 block text-xs font-semibold text-slate-700">
              জমির পরিমাণ
            </label>
            <Input
              id="p-area"
              type="number"
              step="0.1"
              min="0.1"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="p-unit" className="mb-1.5 block text-xs font-semibold text-slate-700">
              একক
            </label>
            <SearchableSelect
              id="p-unit"
              options={unitOptions}
              value={unit}
              onChange={(val) => setUnit(val as any)}
              placeholder="একক নির্বাচন..."
              searchPlaceholder="বিঘা, শতক, একর..."
              ariaLabel="জমির একক নির্বাচন"
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="p-price" className="mb-1.5 block text-xs font-semibold text-slate-700">
              বিক্রয় মূল্য (৳/কেজি)
            </label>
            <Input
              id="p-price"
              type="number"
              step="0.5"
              placeholder="রেফারেন্স দাম"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-12">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-700">বিক্রির সময় (দামের বাস্তব প্রভাব):</span>
              {timingOptions.map((opt) => {
                const active = harvestTiming === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setHarvestTiming(opt.value as any);
                      setSellingPrice('');
                    }}
                    className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                      active
                        ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-end sm:col-span-2 lg:col-span-2">
            <button
              type="submit"
              className="h-11 w-full rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-800 whitespace-nowrap"
            >
              হিসাব করুন
            </button>
          </div>
        </form>

        {profitEnv?.data && (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950">
              <p className="font-bold">
                ব্যবহৃত খামারদর: {formatBdt(profitEnv.data.basePriceUsedBdtPerKg)}/কেজি ({formatBdt(Math.round(profitEnv.data.basePriceUsedBdtPerKg * 40))}/মণ) • {profitEnv.data.harvestTimingLabelBn}
              </p>
              <p className="mt-0.5 text-amber-900">
                উৎস: {profitEnv.data.priceSourceName} — {profitEnv.data.harvestTimingNoteBn}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
              <div className="rounded-xl bg-emerald-50 p-3">
                <span className="text-slate-600">ব্রেক-ইভেন মূল্য</span>
                <p className="mt-1 text-base font-extrabold text-emerald-950">
                  {formatBdt(profitEnv.data.breakEvenPricePerKg)}/কেজি
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">শতক প্রতি লাভ</span>
                <p className="mt-1 text-base font-extrabold">{formatBdt(profitEnv.data.profitPerDecimalBdt)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">বিঘা প্রতি লাভ</span>
                <p className="mt-1 text-base font-extrabold">{formatBdt(profitEnv.data.profitPerBighaBdt)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">একর প্রতি লাভ</span>
                <p className="mt-1 text-base font-extrabold">{formatBdt(profitEnv.data.profitPerAcreBdt)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-600">হেক্টর প্রতি লাভ</span>
                <p className="mt-1 text-base font-extrabold">{formatBdt(profitEnv.data.profitPerHectareBdt)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {[
                profitEnv.data.scenarios.bestCase,
                profitEnv.data.scenarios.expected,
                profitEnv.data.scenarios.worstCase,
              ].map((sc: any) => (
                <div key={sc.labelBn} className="rounded-xl border border-slate-200 p-4 text-xs">
                  <h3 className="font-extrabold text-slate-900">{sc.labelBn}</h3>
                  <dl className="mt-2 space-y-1">
                    <div className="flex justify-between">
                      <dt>উৎপাদন:</dt>
                      <dd className="font-bold">
                        {formatBnNumber(sc.productionKg)} কেজি ({formatBnNumber(sc.productionMaund)} মণ)
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>বিক্রয় দর:</dt>
                      <dd className="font-bold">{formatBdt(sc.sellingPriceBdtPerKg)}/কেজি</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>মোট আয়:</dt>
                      <dd className="font-bold">{formatBdt(sc.revenueBdt)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>মোট খরচ:</dt>
                      <dd className="font-bold">{formatBdt(sc.totalCostBdt)}</dd>
                    </div>
                    <div className="flex justify-between border-t pt-1 font-extrabold text-emerald-800">
                      <dt>নিট লাভ (ROI {formatBnNumber(sc.roiPercent)}%):</dt>
                      <dd>{formatBdt(sc.profitBdt)}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-extrabold text-emerald-950">
            <TrendingUp className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2>FAOSTAT প্রকৃত বাংলাদেশ জাতীয় ফলন (২০১৮–২০২৪)</h2>
          </div>
          <div className="w-full sm:w-64">
            <SearchableSelect
              options={faoOptions}
              value={selectedItem}
              onChange={setSelectedItem}
              placeholder="FAOSTAT ফসল বাছাই..."
              searchPlaceholder="Rice, Potato, Wheat..."
              ariaLabel="FAOSTAT ফসল নির্বাচন"
            />
          </div>
        </div>

        {yieldEnv?.provenance && <ProvenanceBanner provenance={yieldEnv.provenance} />}

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={filteredYields}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="yieldTonnesPerHa" fill="#15803d" name="জাতীয় গড় ফলন (টন/হেক্টর)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div tabIndex={0} role="region" aria-labelledby="fao-cap" className="krishi-table-wrap">
          <table className="krishi-table text-sm">
            <caption id="fao-cap" className="sr-only">FAOSTAT Bangladesh National Crop Yields</caption>
            <thead>
              <tr>
                <th>বছর</th>
                <th>আবাদি জমি (হেক্টর)</th>
                <th>মোট উৎপাদন (টন)</th>
                <th>ফলন (টন/হেক্টর)</th>
                <th>স্তর</th>
              </tr>
            </thead>
            <tbody>
              {filteredYields.map((r) => (
                <tr key={`${r.item}-${r.year}`}>
                  <th scope="row">{formatBnNumber(r.year)}</th>
                  <td>{formatBnNumber(Math.round(r.areaHarvestedHa || 0).toLocaleString('en-US'))}</td>
                  <td>{formatBnNumber(Math.round(r.productionTonnes || 0).toLocaleString('en-US'))}</td>
                  <td className="font-bold text-emerald-800">{formatBnNumber(r.yieldTonnesPerHa)}</td>
                  <td>{r.geographicLevel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {marketEnv && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-emerald-950">
            কৃষি পণ্যের বাজারদর রেফারেন্স (DAM সংযোগ সীমাবদ্ধতা সহ)
          </h2>
          <ProvenanceBanner provenance={marketEnv.provenance} />
          <div tabIndex={0} role="region" aria-labelledby="dam-cap" className="krishi-table-wrap">
            <table className="krishi-table text-sm">
              <caption id="dam-cap" className="sr-only">Reference market prices</caption>
              <thead>
                <tr>
                  <th>পণ্য</th>
                  <th>সর্বনিম্ন রেফারেন্স (৳/কেজি)</th>
                  <th>সর্বোচ্চ রেফারেন্স (৳/কেজি)</th>
                  <th>ডাটা অবস্থা</th>
                </tr>
              </thead>
              <tbody>
                {marketEnv.data.map((m) => (
                  <tr key={m.slug}>
                    <th scope="row">{m.nameBn} ({m.nameEn})</th>
                    <td>{formatBdt(m.referenceMinPrice)}</td>
                    <td>{formatBdt(m.referenceMaxPrice)}</td>
                    <td>
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                        {m.dataStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
