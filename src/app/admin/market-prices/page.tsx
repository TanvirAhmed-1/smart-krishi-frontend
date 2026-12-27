'use client';

import { useState } from 'react';
import { AdminPriceManagerPanel } from '@/components/AdminPriceManagerPanel';
import { useGetCropsQuery } from '@/redux/features/crops/cropsApi';

export default function AdminMarketPricesPage() {
  const { data: cropsRaw } = useGetCropsQuery();
  const crops: any[] = Array.isArray(cropsRaw) ? cropsRaw : (cropsRaw as any)?.data || [];
  const [feedback, setFeedback] = useState<string | null>(null);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 5000);
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-bold text-emerald-900">
          {feedback}
        </div>
      )}
      <AdminPriceManagerPanel crops={crops} onFeedback={notify} />
    </div>
  );
}
