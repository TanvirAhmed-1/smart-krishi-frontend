'use client';

import { AlertCircle, CheckCircle2, Database, ExternalLink } from 'lucide-react';
import { formatBnNumber } from '@/lib/api';
import {
  useGetDataSourcesQuery,
  useGetDbStatusQuery,
} from '@/redux/features/dataSources/dataSourcesApi';

export function AdminDataSourcesPanel() {
  const { data: registry } = useGetDataSourcesQuery();
  const { data: dbStatus } = useGetDbStatusQuery();

  if (!registry) {
    return <div className="h-64 animate-pulse rounded-2xl bg-emerald-100/70" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-emerald-950">
          ডাটা সোর্স স্বচ্ছতা ও লাইভ যাচাইকরণ রেজিস্ট্রি (Admin)
        </h2>
        <p className="text-xs text-slate-600">
          প্রতিটি এক্সটার্নাল ডাটা সোর্স ও MongoDB Atlas কালেকশন লাইভ যাচাই স্ট্যাটাস।
        </p>
      </div>

      {dbStatus && (
        <section
          className={`rounded-2xl border p-4 shadow-sm ${
            dbStatus.connected
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-amber-300 bg-amber-50 text-amber-950'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold">
                MongoDB ডাটাবেস স্ট্যাটাস ({dbStatus.databaseName}):{' '}
                {dbStatus.connected ? 'সংযুক্ত (Connected)' : 'অপেক্ষমাণ (Fallback Active)'}
              </h3>
              <p className="mt-0.5 text-xs">{dbStatus.statusMessage}</p>
            </div>
            {dbStatus.configuredUriMasked && (
              <code className="rounded bg-white/80 px-2.5 py-1 text-xs">{dbStatus.configuredUriMasked}</code>
            )}
          </div>
          {dbStatus.connected && dbStatus.collections && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {Object.entries(dbStatus.collections).map(([col, cnt]) => (
                <span key={col} className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 font-semibold">
                  {col}: {formatBnNumber(String(cnt))}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="krishi-card p-4">
          <p className="text-xs text-slate-500">মোট সোর্স</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-950 tabular-nums">
            {formatBnNumber(registry.summary.totalSources)}
          </p>
        </div>
        <div className="krishi-card p-4">
          <p className="text-xs text-slate-500">লাইভ REST API সক্রিয়</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700 tabular-nums">
            {formatBnNumber(registry.summary.liveApiVerified)}
          </p>
        </div>
        <div className="krishi-card p-4">
          <p className="text-xs text-slate-500">যাচাইকৃত সিডেড ডাটাবেস</p>
          <p className="mt-1 text-2xl font-extrabold text-sky-700 tabular-nums">
            {formatBnNumber(registry.summary.seededVerifiedDatasets)}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs text-amber-800">পাবলিক API বিহীন / সীমাবদ্ধ</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-900 tabular-nums">
            {formatBnNumber(registry.summary.portalsWithoutPublicApi)}
          </p>
        </div>
      </div>

      <div tabIndex={0} role="region" aria-labelledby="ds-cap" className="krishi-table-wrap">
        <table className="krishi-table text-sm">
          <caption id="ds-cap" className="sr-only">External Data Source Verification Registry</caption>
          <thead>
            <tr>
              <th>সোর্সের নাম</th>
              <th>তথ্যের ধরন</th>
              <th>ইন্টিগ্রেশন পদ্ধতি</th>
              <th>অবস্থা</th>
              <th>কভারেজ ও নোট</th>
            </tr>
          </thead>
          <tbody>
            {registry.sources.map((s: any) => (
              <tr key={s.id}>
                <th scope="row" className="font-bold text-slate-900">
                  <div className="flex items-center gap-1.5">
                    <Database className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    <a href={s.url} target="_blank" rel="noreferrer" className="hover:underline inline-flex items-center gap-1">
                      {s.name}
                      <ExternalLink className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    </a>
                  </div>
                </th>
                <td>{s.category}</td>
                <td>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold">
                    {s.integrationType}
                  </span>
                </td>
                <td>
                  {s.status === 'LIVE_VERIFIED' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      লাইভ যাচাইকৃত
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {s.status}
                    </span>
                  )}
                </td>
                <td className="text-xs text-slate-600 max-w-sm">
                  {s.noteBn || s.limitations?.[0] || 'যাচাইকৃত'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
