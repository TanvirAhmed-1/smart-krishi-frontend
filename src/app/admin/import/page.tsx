'use client';

import { useState } from 'react';
import { FileUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBnNumber } from '@/lib/api';
import { useImportAdminDatasetMutation } from '@/redux/features/admin/adminApi';

const SAMPLE_JSON = JSON.stringify(
  [
    {
      cropSlug: 'boro-rice',
      name: 'BRRI dhan102',
      nameBn: 'ব্রি ধান১০২',
      developedBy: 'BRRI',
      releaseYear: 2023,
      durationDays: 150,
      yieldPotentialTonHa: 8.1,
      diseaseResistanceScore: 4,
      status: 'published',
    },
  ],
  null,
  2,
);

export default function AdminImportPage() {
  const [importDataset, { isLoading }] = useImportAdminDatasetMutation();
  const [target, setTarget] = useState<'varieties' | 'yields'>('varieties');
  const [sourceName, setSourceName] = useState('BARI / BRRI / FAOSTAT Verified JSON');
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const records = JSON.parse(jsonText);
      const res = await importDataset({
        sourceName,
        target,
        records: Array.isArray(records) ? records : [records],
      }).unwrap();
      setFeedback(`ইমপোর্ট সফল: ${formatBnNumber(res.imported ?? 0)}টি রেকর্ড MongoDB-তে যুক্ত হয়েছে।`);
    } catch (err: any) {
      setFeedback(err?.data?.message || 'JSON ফরম্যাট সঠিক নয় বা ইমপোর্ট ব্যর্থ হয়েছে।');
    }
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-bold text-emerald-900">
          {feedback}
        </div>
      )}

      <form onSubmit={handleImport} className="krishi-card p-5 space-y-4">
        <h2 className="text-base font-black text-[var(--ink)] flex items-center gap-2">
          <FileUp className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
          বাল্ক ডেটাসেট ইমপোর্ট (JSON)
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">টার্গেট কালেকশন</label>
            <SearchableSelect
              value={target}
              onChange={(val) => setTarget(val as 'varieties' | 'yields')}
              placeholder="টার্গেট বাছাই..."
              options={[
                { value: 'varieties', label: 'Crop Varieties (জাত)' },
                { value: 'yields', label: 'Yield Records (ফলন)' },
              ]}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">ডেটা সোর্স নাম</label>
            <Input
              required
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">JSON অ্যারে</label>
          <textarea
            rows={10}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-white p-3 font-mono text-xs text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="rounded-lg bg-[var(--brand)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--brand-dark)] disabled:opacity-60"
        >
          {isLoading ? 'ইমপোর্ট হচ্ছে...' : 'ডেটাসেট ইমপোর্ট চালান'}
        </button>
      </form>
    </div>
  );
}
