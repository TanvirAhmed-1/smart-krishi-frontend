'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Leaf, RefreshCw, Sparkles } from 'lucide-react';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBdt } from '@/lib/api';
import { useGetRotationPlanQuery } from '@/redux/features/recommendations/recommendationsApi';

const LAND_TYPES = [
  { key: 'High', labelBn: 'উঁচু জমি' },
  { key: 'Medium High', labelBn: 'মাঝারি উঁচু জমি' },
  { key: 'Medium Low', labelBn: 'মাঝারি নিচু জমি' },
  { key: 'Low', labelBn: 'নিচু জমি' },
];

export function CropRotationPanel({ cropSlug, cropNameBn }: { cropSlug: string; cropNameBn: string }) {
  const [landType, setLandType] = useState('Medium High');
  const { data: env, isLoading, isError } = useGetRotationPlanQuery({ cropSlug, landType });

  if (isLoading) {
    return <div className="krishi-card p-6 animate-pulse h-48" />;
  }

  const plan = env?.data;
  if (isError || !plan) {
    return (
      <div className="krishi-card p-6 text-center text-sm text-[#991b1b]">
        ফসল পর্যায়ক্রম পরিকল্পনা লোড করা যায়নি।
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--ink)] flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-[var(--brand)]" />
            {cropNameBn}-এর পর বছরব্যাপী ফসল পর্যায়ক্রম (Crop Rotation)
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            রবি → খরিফ-১ → খরিফ-২ পুরো বছরে কোন ফসল লাগালে মাটির উর্বরতা ও লাভ বাড়বে।
          </p>
        </div>
        <div className="w-full sm:w-56">
          <SearchableSelect
            value={landType}
            onChange={setLandType}
            placeholder="জমির ধরন..."
            searchPlaceholder="উঁচু, নিচু..."
            ariaLabel="জমির ধরন নির্বাচন"
            options={LAND_TYPES.map((lt) => ({
              value: lt.key,
              label: lt.labelBn,
            }))}
          />
        </div>
      </div>

      {env?.provenance && <ProvenanceBanner provenance={env.provenance} />}

      <div
        className="rounded-[var(--radius-card)] border p-4 text-sm font-semibold flex items-start gap-2"
        style={{
          background: 'var(--status-profit-bg)',
          borderColor: 'var(--status-profit-border)',
          color: 'var(--status-profit)',
        }}
      >
        <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
        <span>{plan.soilBenefitTipBn}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {(plan.seasons || []).map((season: any) => (
          <div key={season.seasonKey} className="krishi-card p-4 space-y-3">
            <div className="border-b border-[var(--border)] pb-2">
              <h3 className="text-base font-extrabold text-[var(--brand-dark)]">{season.labelBn}</h3>
            </div>
            <div className="space-y-3">
              {(season.recommended || []).map((item: any, idx: number) => (
                <Link
                  key={item.slug}
                  href={`/crops/${item.slug}`}
                  className="block rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface-muted)] p-3 transition hover:border-[var(--brand)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-[var(--ink)] flex items-center gap-1.5">
                        {idx === 0 && <span className="rounded bg-[var(--brand)] px-1.5 py-0.5 text-[10px] text-white">সেরা</span>}
                        {item.nameBn}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">{item.categoryBn}</div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[var(--brand)] shrink-0 mt-1" />
                  </div>
                  {item.isNitrogenFixer && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[11px] font-bold text-[#166534]">
                      <Leaf className="h-3 w-3" /> মাটির নাইট্রোজেন বাড়ায়
                    </span>
                  )}
                  <div className="mt-2 text-xs font-bold text-[var(--brand-dark)] tabular-nums">
                    আনুমানিক লাভ/বিঘা: {formatBdt(item.estProfitPerBighaBdt)}
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{item.reasonsBn?.[0]}</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
