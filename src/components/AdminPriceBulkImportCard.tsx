'use client';

import { useState } from 'react';
import { FileUp } from 'lucide-react';
import { useAdminBulkImportPricesMutation } from '@/redux/features/marketYield/marketYieldApi';

interface AdminPriceBulkImportCardProps {
  onFeedback: (msg: string) => void;
}

const DEFAULT_JSON = JSON.stringify(
  [
    {
      cropSlug: 'boro-rice',
      year: 2024,
      season: 'Rabi',
      region: 'Bogura',
      minPriceBdtPerKg: 29,
      avgPriceBdtPerKg: 33,
      maxPriceBdtPerKg: 37,
      priceType: 'FARMGATE',
      sourceName: 'DAM District Market Report',
      verifiedStatus: 'VERIFIED_OFFICIAL',
    },
  ],
  null,
  2,
);

export function AdminPriceBulkImportCard({ onFeedback }: AdminPriceBulkImportCardProps) {
  const [bulkImport, { isLoading: importing }] = useAdminBulkImportPricesMutation();
  const [bulkJson, setBulkJson] = useState(DEFAULT_JSON);

  const handleBulkImport = async () => {
    try {
      const parsed = JSON.parse(bulkJson);
      const res = await bulkImport({ records: Array.isArray(parsed) ? parsed : [parsed] }).unwrap();
      onFeedback(`ইমপোর্ট সম্পন্ন: ${res.imported}টি সফল, ${res.failed}টি ব্যর্থ।`);
    } catch (err: any) {
      onFeedback(err?.data?.message || 'সঠিক JSON ফরম্যাট দিন।');
    }
  };

  const handleCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        onFeedback('CSV ফাইলে হেডার ও কমপক্ষে ১টি ডেটা সারি থাকতে হবে।');
        return;
      }
      const headers = lines[0].split(',').map((h) => h.trim());
      const records = lines.slice(1).map((line) => {
        const cols = line.split(',').map((c) => c.trim());
        const obj: Record<string, any> = {};
        headers.forEach((h, i) => {
          obj[h] = cols[i] ?? '';
        });
        return {
          cropSlug: obj.cropSlug,
          year: Number(obj.year),
          season: obj.season || 'Year-round',
          region: obj.region || 'National (Bangladesh)',
          minPriceBdtPerKg: Number(obj.minPriceBdtPerKg),
          avgPriceBdtPerKg: Number(obj.avgPriceBdtPerKg),
          maxPriceBdtPerKg: Number(obj.maxPriceBdtPerKg),
          priceType: obj.priceType || 'FARMGATE',
          sourceName: obj.sourceName || 'DAM Official CSV',
          verifiedStatus: obj.verifiedStatus || 'VERIFIED_OFFICIAL',
        };
      });
      setBulkJson(JSON.stringify(records, null, 2));
      onFeedback(`${records.length}টি CSV রেকর্ড প্রিভিউতে লোড হয়েছে — "Bulk Import চালান" বাটনে ক্লিক করুন।`);
    } catch {
      onFeedback('CSV ফাইল পড়া যায়নি। ফরম্যাট যাচাই করুন।');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="krishi-card p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-extrabold text-[var(--ink)] flex items-center gap-2">
          <FileUp className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
          একসাথে অনেক বাজারদর ইমপোর্ট (DAM/BBS CSV ফাইল বা JSON)
        </h3>
        <label className="cursor-pointer rounded-[var(--radius-pill)] border border-[var(--brand)] bg-[var(--brand-soft)] px-4 py-1.5 text-xs font-bold text-[var(--brand-dark)]">
          CSV ফাইল আপলোড করুন
          <input type="file" accept=".csv,text/csv" onChange={handleCsvFile} className="sr-only" />
        </label>
      </div>
      <p className="text-xs text-[var(--ink-muted)]">
        CSV হেডার: <code>cropSlug,year,season,region,minPriceBdtPerKg,avgPriceBdtPerKg,maxPriceBdtPerKg,sourceName,verifiedStatus</code>
      </p>
      <textarea
        rows={5}
        value={bulkJson}
        onChange={(e) => setBulkJson(e.target.value)}
        className="w-full rounded-[var(--radius-control)] border border-[var(--border)] p-3 font-mono text-xs"
      />
      <button
        type="button"
        onClick={handleBulkImport}
        disabled={importing}
        className="rounded-[var(--radius-control)] bg-[var(--brand-dark)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
      >
        {importing ? 'ইমপোর্ট হচ্ছে...' : 'Bulk Import চালান'}
      </button>
    </div>
  );
}
