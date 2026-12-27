'use client';

import { useState } from 'react';
import { CheckCircle2, Eye, Plus, Trash2, XCircle } from 'lucide-react';
import { AdminCostTemplateCard } from '@/components/AdminCostTemplateCard';
import { AdminPricePreviewModal } from '@/components/AdminPricePreviewModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBdt, formatBnNumber } from '@/lib/api';
import {
  useAdminDeletePriceMutation,
  useAdminListPriceReportsQuery,
  useAdminListPricesQuery,
  useAdminModeratePriceReportMutation,
  useAdminUpsertPriceMutation,
} from '@/redux/features/marketYield/marketYieldApi';

const PAGE_SIZE = 10;

interface AdminPriceManagerPanelProps {
  crops: any[];
  onFeedback: (msg: string) => void;
}

export function AdminPriceManagerPanel({ crops, onFeedback }: AdminPriceManagerPanelProps) {
  const [filterCrop, setFilterCrop] = useState('');
  const { data: pricesRes } = useAdminListPricesQuery(filterCrop || undefined);
  const { data: reportsRes } = useAdminListPriceReportsQuery();

  const [upsertPrice, { isLoading: savingPrice }] = useAdminUpsertPriceMutation();
  const [deletePrice] = useAdminDeletePriceMutation();
  const [moderateReport] = useAdminModeratePriceReportMutation();
  const [pricePage, setPricePage] = useState(1);
  const [reportPage, setReportPage] = useState(1);
  const [previewPrice, setPreviewPrice] = useState<any | null>(null);

  const [priceForm, setPriceForm] = useState({
    cropSlug: crops[0]?.slug || 'boro-rice',
    year: String(new Date().getFullYear() - 1),
    season: 'Rabi',
    region: 'National (Bangladesh)',
    minPriceBdtPerKg: '28',
    avgPriceBdtPerKg: '32',
    maxPriceBdtPerKg: '36',
    priceType: 'FARMGATE',
    sourceName: 'DAM Official Report',
    sourceUrl: 'https://market.dam.gov.bd/',
    verifiedStatus: 'VERIFIED_OFFICIAL',
  });

  const prices = pricesRes?.data || [];
  const reports = reportsRes?.data || [];
  const pagedPrices = prices.slice((pricePage - 1) * PAGE_SIZE, pricePage * PAGE_SIZE);
  const pagedReports = reports.slice((reportPage - 1) * PAGE_SIZE, reportPage * PAGE_SIZE);

  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertPrice({
        ...priceForm,
        year: Number(priceForm.year),
        minPriceBdtPerKg: Number(priceForm.minPriceBdtPerKg),
        avgPriceBdtPerKg: Number(priceForm.avgPriceBdtPerKg),
        maxPriceBdtPerKg: Number(priceForm.maxPriceBdtPerKg),
      }).unwrap();
      onFeedback('বাজারদরের রেকর্ড সফলভাবে সেভ হয়েছে।');
    } catch (err: any) {
      onFeedback(err?.data?.message || 'রেকর্ড সেভ করা যায়নি।');
    }
  };

  const handleDeletePrice = async (id: string) => {
    try {
      await deletePrice(id).unwrap();
      onFeedback('বাজারদরের রেকর্ড মুছে ফেলা হয়েছে।');
    } catch (err: any) {
      onFeedback(err?.data?.message || 'মুছতে সমস্যা হয়েছে।');
    }
  };

  const handleModerate = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await moderateReport({ id, status }).unwrap();
      onFeedback(status === 'APPROVED' ? 'কৃষকের দাম অনুমোদিত হয়েছে।' : 'রিপোর্ট বাতিল করা হয়েছে।');
    } catch (err: any) {
      onFeedback(err?.data?.message || 'আপডেট করা যায়নি।');
    }
  };

  return (
    <div className="space-y-6">
      {/* Add / Update Verified Price Record */}
      <form onSubmit={handleSavePrice} className="krishi-card p-5 space-y-4">
        <h3 className="text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
          <Plus className="h-5 w-5 text-[var(--brand)]" />
          ভেরিফায়েড ৩ বছরের বাজারদর যোগ / আপডেট করুন
        </h3>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-4">
          <div>
            <label htmlFor="mp-crop" className="mb-1 block text-xs font-semibold text-slate-700">ফসল</label>
            <SearchableSelect
              id="mp-crop"
              value={priceForm.cropSlug}
              onChange={(val) => setPriceForm((p) => ({ ...p, cropSlug: val }))}
              placeholder="ফসল বাছাই..."
              searchPlaceholder="ধান, আলু..."
              options={crops.map((c: any) => ({
                value: c.slug,
                label: `${c.nameBn} (${c.slug})`,
                imageUrl: c.imageUrl,
              }))}
            />
          </div>

          <div>
            <label htmlFor="mp-year" className="mb-1 block text-xs font-semibold text-slate-700">বছর</label>
            <Input
              id="mp-year"
              type="number"
              min="2015"
              max="2035"
              placeholder="বছর"
              value={priceForm.year}
              onChange={(e) => setPriceForm((p) => ({ ...p, year: e.target.value }))}
              className="tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="mp-season" className="mb-1 block text-xs font-semibold text-slate-700">মৌসুম</label>
            <SearchableSelect
              id="mp-season"
              value={priceForm.season}
              onChange={(val) => setPriceForm((p) => ({ ...p, season: val }))}
              placeholder="মৌসুম..."
              searchPlaceholder="Rabi, Kharif..."
              options={[
                { value: 'Rabi', label: 'Rabi' },
                { value: 'Kharif-1', label: 'Kharif-1' },
                { value: 'Kharif-2', label: 'Kharif-2' },
                { value: 'Year-round', label: 'Year-round' },
              ]}
            />
          </div>

          <div>
            <label htmlFor="mp-region" className="mb-1 block text-xs font-semibold text-slate-700">এলাকা / জেলা</label>
            <Input
              id="mp-region"
              type="text"
              placeholder="এলাকা/জেলা"
              value={priceForm.region}
              onChange={(e) => setPriceForm((p) => ({ ...p, region: e.target.value }))}
            />
          </div>

          <div>
            <label htmlFor="mp-min" className="mb-1 block text-xs font-semibold text-slate-700">সর্বনিম্ন দাম (৳/কেজি)</label>
            <Input
              id="mp-min"
              type="number"
              step="0.1"
              placeholder="সর্বনিম্ন (টাকা/কেজি)"
              value={priceForm.minPriceBdtPerKg}
              onChange={(e) => setPriceForm((p) => ({ ...p, minPriceBdtPerKg: e.target.value }))}
              className="tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="mp-avg" className="mb-1 block text-xs font-semibold text-slate-700">গড় দাম (৳/কেজি)</label>
            <Input
              id="mp-avg"
              type="number"
              step="0.1"
              placeholder="গড় (টাকা/কেজি)"
              value={priceForm.avgPriceBdtPerKg}
              onChange={(e) => setPriceForm((p) => ({ ...p, avgPriceBdtPerKg: e.target.value }))}
              className="tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="mp-max" className="mb-1 block text-xs font-semibold text-slate-700">সর্বোচ্চ দাম (৳/কেজি)</label>
            <Input
              id="mp-max"
              type="number"
              step="0.1"
              placeholder="সর্বোচ্চ (টাকা/কেজি)"
              value={priceForm.maxPriceBdtPerKg}
              onChange={(e) => setPriceForm((p) => ({ ...p, maxPriceBdtPerKg: e.target.value }))}
              className="tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="mp-status" className="mb-1 block text-xs font-semibold text-slate-700">যাচাই স্ট্যাটাস</label>
            <SearchableSelect
              id="mp-status"
              value={priceForm.verifiedStatus}
              onChange={(val) => setPriceForm((p) => ({ ...p, verifiedStatus: val }))}
              placeholder="যাচাই স্ট্যাটাস..."
              searchPlaceholder="Verified..."
              options={[
                { value: 'VERIFIED_OFFICIAL', label: 'অফিসিয়াল ভেরিফায়েড (DAM/BBS/DAE)' },
                { value: 'FARMER_VERIFIED', label: 'কৃষক ভেরিফায়েড' },
                { value: 'REFERENCE_BASELINE', label: 'রেফারেন্স বেসলাইন' },
              ]}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="mp-source" className="mb-1 block text-xs font-semibold text-slate-700">তথ্যসূত্র (Source Name)</label>
            <Input
              id="mp-source"
              type="text"
              placeholder="সোর্সের নাম (যেমন: DAM Report 2024)"
              value={priceForm.sourceName}
              onChange={(e) => setPriceForm((p) => ({ ...p, sourceName: e.target.value }))}
            />
          </div>

          <div className="sm:col-span-2 flex items-end">
            <Button type="submit" disabled={savingPrice} className="w-full">
              {savingPrice ? 'সেভ হচ্ছে...' : 'বাজারদর রেকর্ড সেভ করুন'}
            </Button>
          </div>
        </div>
      </form>

      {/* Cost Template Editor (Hectare Basis) */}
      <AdminCostTemplateCard crops={crops} onFeedback={onFeedback} />

      {/* Stored Price History Table */}
      <div className="krishi-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-[var(--ink)]">
            সংরক্ষিত বাজারদর রেকর্ড ({formatBnNumber(prices.length)})
          </h3>
          <div className="w-full sm:w-56">
            <SearchableSelect
              value={filterCrop}
              onChange={(val) => {
                setFilterCrop(val);
                setPricePage(1);
              }}
              placeholder="সব ফসল"
              searchPlaceholder="ফসল খুঁজুন..."
              options={[
                { value: '', label: 'সব ফসল' },
                ...crops.map((c: any) => ({
                  value: c.slug,
                  label: c.nameBn,
                  sublabel: c.nameEn,
                  imageUrl: c.imageUrl,
                })),
              ]}
            />
          </div>
        </div>

        {prices.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)]">
            এখনো কোনো অফিসিয়াল বাজারদর রেকর্ড যোগ করা হয়নি (ফসলের পেজে আপাতত স্বচ্ছ রেফারেন্স বেসলাইন দেখানো হচ্ছে)।
          </p>
        ) : (
          <div className="krishi-table-wrap">
            <table className="krishi-table text-sm">
              <thead>
                <tr>
                  <th>ফসল</th>
                  <th>বছর / মৌসুম</th>
                  <th>এলাকা</th>
                  <th>দাম (কেজি)</th>
                  <th>স্ট্যাটাস</th>
                  <th>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {pagedPrices.map((r: any) => (
                  <tr key={r._id}>
                    <td className="font-bold">{r.cropSlug}</td>
                    <td>
                      {r.year} ({r.season})
                    </td>
                    <td>{r.region}</td>
                    <td className="tabular-nums">
                      ৳{r.minPriceBdtPerKg} / <b>৳{r.avgPriceBdtPerKg}</b> / ৳{r.maxPriceBdtPerKg}
                    </td>
                    <td>{r.verifiedStatus}</td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Button variant="outline" size="icon" onClick={() => setPreviewPrice(r)} aria-label={`${r.cropSlug} লাইভ প্রিভিউ`} title="লাইভ প্রিভিউ">
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button variant="destructive" size="icon" onClick={() => handleDeletePrice(r._id)} aria-label={`${r.cropSlug} বাজারদর মুছুন`} title="মুছুন">
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={pricePage} pageSize={PAGE_SIZE} total={prices.length} onPageChange={setPricePage} />
      </div>

      {/* Farmer Price Reports Moderation */}
      <div className="krishi-card p-5 space-y-3">
        <h3 className="text-base font-extrabold text-[var(--ink)]">
          কৃষকের জমা দেওয়া বিক্রয়মূল্য যাচাই ({formatBnNumber(reports.length)})
        </h3>
        {reports.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)]">এখনো কোনো কৃষকের বিক্রয়মূল্য রিপোর্ট জমা পড়েনি।</p>
        ) : (
          <div className="krishi-table-wrap">
            <table className="krishi-table text-sm">
              <thead>
                <tr>
                  <th>ফসল</th>
                  <th>কৃষক ও এলাকা</th>
                  <th>বিক্রয়মূল্য</th>
                  <th>স্ট্যাটাস</th>
                  <th>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {pagedReports.map((rep: any) => (
                  <tr key={rep._id}>
                    <td className="font-bold">{rep.cropSlug}</td>
                    <td>
                      {rep.farmerName} — {rep.districtBn} ({rep.marketName})
                    </td>
                    <td className="tabular-nums font-bold">
                      {formatBdt(rep.priceBdtPerKg)}/কেজি ({formatBdt(Math.round(rep.priceBdtPerKg * 40))}/মণ)
                    </td>
                    <td>{rep.status}</td>
                    <td className="space-x-2 whitespace-nowrap">
                      {rep.status !== 'APPROVED' && (
                        <button
                          type="button"
                          onClick={() => handleModerate(rep._id, 'APPROVED')}
                          className="inline-flex items-center gap-1 rounded bg-[#dcfce7] px-2.5 py-1 text-xs font-bold text-[#166534]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                      )}
                      {rep.status !== 'REJECTED' && (
                        <button
                          type="button"
                          onClick={() => handleModerate(rep._id, 'REJECTED')}
                          className="inline-flex items-center gap-1 rounded bg-[#fee2e2] px-2.5 py-1 text-xs font-bold text-[#991b1b]"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={reportPage} pageSize={PAGE_SIZE} total={reports.length} onPageChange={setReportPage} />
      </div>

      <AdminPricePreviewModal
        record={previewPrice}
        cropNameBn={previewPrice ? crops.find((c: any) => c.slug === previewPrice.cropSlug)?.nameBn : undefined}
        onClose={() => setPreviewPrice(null)}
      />
    </div>
  );
}
