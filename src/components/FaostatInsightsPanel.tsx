'use client';

import { BarChart3, Info, TrendingDown, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatBnNumber } from '@/lib/api';

interface FaostatRow {
  year: number;
  yieldTonnesPerHa: number;
  areaHarvestedHa?: number;
  productionTonnes?: number;
  source?: string;
}

interface FaostatInsightsPanelProps {
  cropNameBn: string;
  cropNameEn: string;
  faostatItem?: string | null;
  expectedYieldTonPerHa: { min: number; max: number };
  historicalYields?: FaostatRow[];
}

export function computeFaostatStats(rows: FaostatRow[] = []) {
  if (!rows.length) return null;
  const sorted = [...rows].sort((a, b) => a.year - b.year);
  const recent3 = sorted.slice(-3);
  const latest = sorted[sorted.length - 1];
  const prev = sorted.length > 1 ? sorted[sorted.length - 2] : null;
  const yields3 = recent3.map((r) => Number(r.yieldTonnesPerHa) || 0);
  const avg3 = yields3.reduce((s, n) => s + n, 0) / yields3.length;
  const minAll = Math.min(...sorted.map((r) => Number(r.yieldTonnesPerHa) || 0));
  const maxAll = Math.max(...sorted.map((r) => Number(r.yieldTonnesPerHa) || 0));
  const trendPct =
    prev && prev.yieldTonnesPerHa > 0
      ? ((latest.yieldTonnesPerHa - prev.yieldTonnesPerHa) / prev.yieldTonnesPerHa) * 100
      : 0;

  return {
    sorted,
    recent3,
    latest,
    avg3: Number(avg3.toFixed(2)),
    minAll: Number(minAll.toFixed(2)),
    maxAll: Number(maxAll.toFixed(2)),
    trendPct: Number(trendPct.toFixed(1)),
  };
}

export function FaostatInsightsPanel({
  cropNameBn,
  cropNameEn,
  faostatItem,
  expectedYieldTonPerHa,
  historicalYields = [],
}: FaostatInsightsPanelProps) {
  const stats = computeFaostatStats(historicalYields);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-extrabold text-emerald-950">
            <BarChart3 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            FAOSTAT বাংলাদেশ জাতীয় ঐতিহাসিক ফলন ({faostatItem || cropNameEn})
          </h3>
          <p className="text-xs text-slate-600">
            জাতিসংঘের FAO-এর অফিশিয়াল বাংলাদেশ (Area Code 16) বার্ষিক গড় ফলন, আবাদি জমি ও উৎপাদন ডাটা।
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900">
          স্তর: জাতীয় গড় (NATIONAL)
        </span>
      </div>

      {stats ? (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="text-[11px] text-slate-600">সবশেষ ({formatBnNumber(stats.latest.year)}) ফলন</p>
              <p className="mt-0.5 text-base font-extrabold text-emerald-950">
                {formatBnNumber(stats.latest.yieldTonnesPerHa)} টন/হেঃ
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-3">
              <p className="text-[11px] text-slate-600">গত ৩ বছরের গড়</p>
              <p className="mt-0.5 text-base font-extrabold text-emerald-900">
                {formatBnNumber(stats.avg3)} টন/হেঃ
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-3">
              <p className="text-[11px] text-slate-600">সর্বনিম্ন – সর্বোচ্চ</p>
              <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                {formatBnNumber(stats.minAll)} – {formatBnNumber(stats.maxAll)} টন/হেঃ
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-3">
              <p className="text-[11px] text-slate-600">আগের বছরের তুলনায়</p>
              <p
                className={`mt-0.5 flex items-center gap-1 text-base font-extrabold ${
                  stats.trendPct >= 0 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {stats.trendPct >= 0 ? (
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <TrendingDown className="h-4 w-4" aria-hidden="true" />
                )}
                {stats.trendPct >= 0 ? '+' : ''}
                {formatBnNumber(stats.trendPct)}%
              </p>
            </div>
          </div>

          <div className="h-60 w-full rounded-xl border border-emerald-100 bg-white p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.sorted}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="yieldTonnesPerHa" fill="#15803d" radius={[6, 6, 0, 0]} name="জাতীয় গড় ফলন (টন/হেক্টর)" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {stats.latest.areaHarvestedHa && stats.latest.productionTonnes && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <span className="text-slate-600">{formatBnNumber(stats.latest.year)} সালে দেশে মোট আবাদ: </span>
                <strong className="text-emerald-950">
                  {formatBnNumber(Math.round(stats.latest.areaHarvestedHa))} হেক্টর
                </strong>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <span className="text-slate-600">{formatBnNumber(stats.latest.year)} সালে দেশে মোট উৎপাদন: </span>
                <strong className="text-emerald-950">
                  {formatBnNumber(Math.round(stats.latest.productionTonnes))} টন
                </strong>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs text-slate-700">
          এই ফসলের ({cropNameBn}) জন্য FAOSTAT-এ আলাদা জাতীয় সিরিজ নেই; BARI/BRRI গবেষণা বেঞ্চমার্ক অনুসারে সম্ভাব্য ফলন{' '}
          <strong>
            {formatBnNumber(expectedYieldTonPerHa.min)}–{formatBnNumber(expectedYieldTonPerHa.max)} টন/হেক্টর
          </strong>
          ।
        </div>
      )}

      {/* What FAOSTAT is used for */}
      <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 text-xs space-y-1.5 text-slate-800">
        <p className="flex items-center gap-1.5 font-extrabold text-sky-950">
          <Info className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
          FAOSTAT কী ও আমাদের প্ল্যাটফর্মে এটি কী কাজে লাগে?
        </p>
        <ul className="list-disc space-y-1 pl-4 text-slate-700">
          <li>
            <strong>বাস্তব ফলন বেঞ্চমার্ক:</strong> বিগত কয়েক বছরে বাংলাদেশে {cropNameBn}-এর হেক্টরপ্রতি আসল গড় উৎপাদন কত ছিল তা যাচাই করে।
          </li>
          <li>
            <strong>ফলন ও লাভ অনুমানের নিরাপত্তা:</strong> ক্যালকুলেটর বা এআই যেন অবাস্তব বেশি ফলন না দেখায়, সেজন্য FAOSTAT জাতীয় গড়কে রেফারেন্স হিসেবে ব্যবহার করা হয়।
          </li>
          <li>
            <strong>সতর্কতা:</strong> এটি বাংলাদেশ জাতীয় পর্যায়ের গড় তথ্য — আপনার নির্দিষ্ট উপজেলার প্রকৃত ফলন মাটি, জাত (যেমন হাইব্রিড) ও আবহাওয়ার ওপর নির্ভর করে এর চেয়ে বেশি বা কম হতে পারে।
          </li>
        </ul>
      </div>
    </div>
  );
}
