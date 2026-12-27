'use client';

import { useEffect } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('App Error Boundary:', error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-black text-slate-900">পেজ লোড করতে সাময়িক সমস্যা হয়েছে</h2>
      <p className="mt-1.5 text-sm text-slate-600">
        নেটওয়ার্ক বা সার্ভার সংযোগের কারণে তথ্য আনা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        আবার চেষ্টা করুন
      </button>
    </div>
  );
}
