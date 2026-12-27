'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Database, TrendingUp, UserPlus, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Pagination } from '@/components/ui/pagination';
import { formatBnNumber } from '@/lib/api';
import { useGetAdminOverviewQuery } from '@/redux/features/admin/adminApi';

const USERS_PAGE_SIZE = 5;

function formatShortBnDate(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Intl.DateTimeFormat('bn-BD', { day: 'numeric', month: 'short' }).format(
    new Date(y, m - 1, d),
  );
}

function formatFullBnDateTime(iso?: string) {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dt);
}

export default function AdminOverviewPage() {
  const { data: overview, isLoading } = useGetAdminOverviewQuery();
  const [userPage, setUserPage] = useState(1);

  const collections = Object.entries(overview?.status?.collections || {});
  const summary = overview?.registrationSummary || { today: 0, last7Days: 0, last30Days: 0, total: 0 };
  const recentUsers: any[] = overview?.recentUsers || [];

  const chartData = useMemo(
    () =>
      (overview?.dailyRegistrations || []).map((row: { date: string; count: number }) => ({
        date: row.date,
        label: formatShortBnDate(row.date),
        count: Number(row.count) || 0,
      })),
    [overview?.dailyRegistrations],
  );

  const pagedUsers = recentUsers.slice((userPage - 1) * USERS_PAGE_SIZE, userPage * USERS_PAGE_SIZE);

  if (isLoading) {
    return (
      <div className="krishi-card p-6 text-sm text-slate-500">
        ড্যাশবোর্ড তথ্য লোড হচ্ছে...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Daily User Registration Analytics */}
      <section className="krishi-card p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-black text-slate-900">
              <UserPlus className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
              প্রতিদিনের নতুন ইউজার রেজিস্ট্রেশন (গত ১৪ দিন)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              প্রতিদিন কতজন নতুন কৃষক ও ব্যবহারকারী রেজিস্ট্রেশন করেছেন তার লাইভ হিসাব
            </p>
          </div>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--brand-dark)] transition hover:bg-emerald-100"
          >
            সব ইউজার দেখুন <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'আজকের রেজিস্ট্রেশন', value: summary.today, icon: UserPlus, tone: 'bg-emerald-50 text-emerald-700' },
            { label: 'গত ৭ দিনে নতুন', value: summary.last7Days, icon: TrendingUp, tone: 'bg-sky-50 text-sky-700' },
            { label: 'গত ৩০ দিনে নতুন', value: summary.last30Days, icon: CalendarDays, tone: 'bg-amber-50 text-amber-700' },
            { label: 'মোট রেজিস্টার্ড ইউজার', value: summary.total, icon: Users, tone: 'bg-slate-100 text-slate-700' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-3.5"
              >
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">{stat.label}</p>
                  <p className="mt-1 text-2xl font-black text-slate-900 tabular-nums">
                    {formatBnNumber(stat.value)}
                  </p>
                </div>
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            );
          })}
        </div>

        <div className="h-64 w-full rounded-xl border border-slate-100 bg-slate-50/50 p-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }}
                formatter={(val: any) => [`${formatBnNumber(Number(val))} জন`, 'নতুন রেজিস্ট্রেশন']}
                labelFormatter={(label) => `তারিখ: ${label}`}
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
              />
              <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-black text-slate-900">
            সাম্প্রতিক নতুন ইউজার ({formatBnNumber(recentUsers.length)})
          </h3>
          <div tabIndex={0} role="region" aria-label="সাম্প্রতিক নতুন ইউজার তালিকা" className="overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr className="border-b border-slate-200/80">
                  <th className="px-4 py-2.5">নাম</th>
                  <th className="px-4 py-2.5">ইমেইল / ফোন</th>
                  <th className="px-4 py-2.5">এলাকা</th>
                  <th className="px-4 py-2.5">রোল</th>
                  <th className="px-4 py-2.5 text-right">রেজিস্ট্রেশন সময়</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {pagedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                      এখনো কোনো ইউজার পাওয়া যায়নি।
                    </td>
                  </tr>
                ) : (
                  pagedUsers.map((u: any) => (
                    <tr key={u._id} className="transition hover:bg-emerald-50/40">
                      <td className="px-4 py-2.5 font-bold text-slate-900">{u.fullName}</td>
                      <td className="px-4 py-2.5 text-slate-600">{u.email || u.phone || '—'}</td>
                      <td className="px-4 py-2.5 text-slate-600">{u.district || 'বাংলাদেশ'}</td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-500 tabular-nums">
                        {formatFullBnDateTime(u.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={userPage}
            pageSize={USERS_PAGE_SIZE}
            total={recentUsers.length}
            onPageChange={setUserPage}
          />
        </div>
      </section>

      {/* System Collection Counts */}
      <section className="krishi-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-black text-slate-900">
              <Database className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
              সিস্টেম ডেটা ওভারভিউ
            </h2>
            <p className="text-xs text-slate-500">
              MongoDB Atlas-এর সব কালেকশনের লাইভ রেকর্ড সংখ্যা
            </p>
          </div>
          <Link
            href="/admin/import"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--brand-dark)] hover:bg-emerald-100"
          >
            ডেটা ইমপোর্ট করুন <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {collections.map(([name, count]) => (
            <div
              key={name}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
            >
              <p className="truncate text-[11px] font-semibold text-slate-500">{name}</p>
              <p className="mt-1 text-xl font-black text-[var(--brand-dark)] tabular-nums">
                {formatBnNumber(String(count))}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
