'use client';

import Link from 'next/link';
import { Shield } from 'lucide-react';
import { AdminDataSourcesPanel } from '@/components/AdminDataSourcesPanel';
import { useAppSelector } from '@/redux/hook';

export default function DataSourcesPage() {
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user && ['Admin', 'Super Admin'].includes(user.role);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl py-10">
        <div className="krishi-card p-7 text-center space-y-4">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Shield className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="text-xl font-black text-[var(--ink)]">
            এই পেজটি শুধুমাত্র অ্যাডমিনের জন্য সংরক্ষিত
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            ডাটা সোর্স ও ডাটাবেস স্ট্যাটাস এখন অ্যাডমিন ড্যাশবোর্ড থেকে পরিচালনা করা হয়।
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <Link
              href="/admin"
              className="inline-flex items-center rounded-lg bg-[var(--brand)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--brand-dark)]"
            >
              অ্যাডমিন প্যানেলে যান
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-white px-4 py-2 text-xs font-bold text-[var(--ink)]"
            >
              হোমপেজে ফিরুন
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <AdminDataSourcesPanel />;
}
