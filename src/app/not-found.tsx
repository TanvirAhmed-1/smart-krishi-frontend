import Link from 'next/link';
import { ArrowLeft, Sprout } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
        <Sprout className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-emerald-700">404 • পেজ পাওয়া যায়নি</p>
      <h1 className="mt-1.5 text-2xl font-black text-slate-900">আপনি যে পেজটি খুঁজছেন তা পাওয়া যায়নি</h1>
      <p className="mt-2 text-sm text-slate-600">
        লিংকটি ভুল হতে পারে অথবা ফসল/তথ্যটি সরিয়ে ফেলা হয়েছে। হোমপেজ বা ফসলের তালিকা থেকে আবার খুঁজে দেখুন।
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          হোমপেজে ফিরে যান
        </Link>
        <Link
          href="/crops"
          className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          সব ফসল দেখুন
        </Link>
      </div>
    </div>
  );
}
