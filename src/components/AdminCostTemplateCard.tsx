'use client';

import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useAdminUpsertCostTemplateMutation } from '@/redux/features/marketYield/marketYieldApi';

interface AdminCostTemplateCardProps {
  crops: any[];
  onFeedback: (msg: string) => void;
}

const COST_FIELDS = [
  { key: 'seedBdt', label: 'বীজ (৳/হেঃ)' },
  { key: 'landPrepBdt', label: 'জমি তৈরি (৳/হেঃ)' },
  { key: 'fertilizerBdt', label: 'সার (৳/হেঃ)' },
  { key: 'pesticideBdt', label: 'বালাইনাশক (৳/হেঃ)' },
  { key: 'irrigationBdt', label: 'সেচ (৳/হেঃ)' },
  { key: 'laborBdt', label: 'শ্রমিক (৳/হেঃ)' },
  { key: 'otherBdt', label: 'অন্যান্য (৳/হেঃ)' },
] as const;

export function AdminCostTemplateCard({ crops, onFeedback }: AdminCostTemplateCardProps) {
  const [upsertCost, { isLoading: savingCost }] = useAdminUpsertCostTemplateMutation();
  const [costForm, setCostForm] = useState({
    cropSlug: crops[0]?.slug || 'boro-rice',
    seedBdt: '11000',
    landPrepBdt: '13000',
    fertilizerBdt: '18000',
    pesticideBdt: '9500',
    irrigationBdt: '10500',
    laborBdt: '27000',
    otherBdt: '6000',
    sourceName: 'BARC / Admin Verified Cost Baseline',
  });

  const handleSaveCost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertCost({
        cropSlug: costForm.cropSlug,
        seedBdt: Number(costForm.seedBdt) || 0,
        landPrepBdt: Number(costForm.landPrepBdt) || 0,
        fertilizerBdt: Number(costForm.fertilizerBdt) || 0,
        pesticideBdt: Number(costForm.pesticideBdt) || 0,
        irrigationBdt: Number(costForm.irrigationBdt) || 0,
        laborBdt: Number(costForm.laborBdt) || 0,
        otherBdt: Number(costForm.otherBdt) || 0,
        sourceName: costForm.sourceName,
      }).unwrap();
      onFeedback(`'${costForm.cropSlug}'-এর হেক্টর প্রতি খরচ টেমপ্লেট সেভ হয়েছে।`);
    } catch (err: any) {
      onFeedback(err?.data?.message || 'খরচ টেমপ্লেট সেভ করা যায়নি।');
    }
  };

  return (
    <form onSubmit={handleSaveCost} className="krishi-card p-5 space-y-4">
      <h3 className="text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
        <Calculator className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
        প্রতি হেক্টর চাষ খরচের টেমপ্লেট নির্ধারণ করুন
      </h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2">
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">ফসল</label>
          <SearchableSelect
            value={costForm.cropSlug}
            onChange={(val) => setCostForm((p) => ({ ...p, cropSlug: val }))}
            placeholder="ফসল বাছাই..."
            searchPlaceholder="ধান, আলু..."
            options={crops.map((c: any) => ({
              value: c.slug,
              label: `${c.nameBn} (${c.slug})`,
              imageUrl: c.imageUrl,
            }))}
          />
        </div>
        {COST_FIELDS.map((f) => (
          <div key={f.key}>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">{f.label}</label>
            <Input
              type="number"
              min="0"
              value={(costForm as any)[f.key]}
              onChange={(e) => setCostForm((p) => ({ ...p, [f.key]: e.target.value }))}
              className="tabular-nums"
            />
          </div>
        ))}
        <div className="col-span-2 sm:col-span-3">
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">সোর্সের নাম</label>
          <Input
            value={costForm.sourceName}
            onChange={(e) => setCostForm((p) => ({ ...p, sourceName: e.target.value }))}
          />
        </div>
        <div className="col-span-2 sm:col-span-1 flex items-end">
          <button
            type="submit"
            disabled={savingCost}
            className="h-11 w-full rounded-lg bg-[var(--brand)] px-4 text-sm font-bold text-white hover:bg-[var(--brand-dark)] disabled:opacity-60"
          >
            {savingCost ? 'সেভ হচ্ছে...' : 'খরচ সেভ করুন'}
          </button>
        </div>
      </div>
    </form>
  );
}
