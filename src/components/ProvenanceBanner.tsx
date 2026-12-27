'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Database, ExternalLink, Info, ShieldCheck } from 'lucide-react';
import type { DataProvenance } from '@/lib/api';

const LEVEL_LABELS_BN: Record<DataProvenance['geographicLevel'], string> = {
  FARM_EXACT: 'খামার / GPS স্তর',
  UPAZILA: 'উপজেলা স্তর',
  DISTRICT: 'জেলা স্তর',
  AEZ: 'কৃষি পরিবেশ অঞ্চল (AEZ)',
  NATIONAL: 'জাতীয় স্তর (National)',
};

export function ProvenanceBanner({
  provenance,
  titleBn = '১০০% ডাটা সোর্স ও স্বচ্ছতা বিবরণ',
}: {
  provenance: DataProvenance;
  titleBn?: string;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      aria-label={titleBn}
      className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm text-emerald-950"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-semibold text-white">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            যাচাইকৃত সোর্স
          </span>
          <span className="font-semibold">{provenance.sourceName}</span>
          <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-emerald-800 border border-emerald-200">
            স্তর: {LEVEL_LABELS_BN[provenance.geographicLevel] || provenance.geographicLevel}
          </span>
          <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-emerald-800 border border-emerald-200">
            ধরন: {provenance.measurementType}
          </span>
          <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-emerald-800 border border-emerald-200">
            ডাটা কভারেজ: {provenance.coveragePercent}%
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-3 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
        >
          <Database className="h-3.5 w-3.5" aria-hidden="true" />
          {expanded ? 'সংক্ষিপ্ত করুন' : 'সীমাবদ্ধতা ও বিস্তারিত দেখুন'}
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 space-y-1.5 border-t border-emerald-200 pt-2.5 text-xs text-emerald-900">
          <p>
            <strong>সর্বশেষ আপডেট:</strong> {new Date(provenance.lastSyncedAt).toLocaleString('bn-BD')}
            {provenance.attribution ? ` • ${provenance.attribution}` : ''}
          </p>
          <p className="flex items-center gap-1">
            <strong>উৎস লিংক:</strong>
            <a
              href={provenance.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 underline"
            >
              {provenance.sourceUrl}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </p>
          {provenance.limitations.length > 0 && (
            <div className="rounded-lg bg-amber-50/90 border border-amber-200 p-2 text-amber-950">
              <p className="font-semibold flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                ডাটার সীমাবদ্ধতা ও নোট (কোনো গোপন অনুমান নেই):
              </p>
              <ul className="mt-1 list-disc pl-5 space-y-0.5">
                {provenance.limitations.map((lim, idx) => (
                  <li key={idx}>{lim}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
