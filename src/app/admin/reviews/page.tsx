'use client';

import { useState } from 'react';
import { CheckCircle2, ClipboardCheck, Eye, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBnNumber } from '@/lib/api';
import {
  useCreateContentReviewMutation,
  useGetContentReviewsQuery,
  useUpdateContentReviewStatusMutation,
} from '@/redux/features/admin/adminApi';

const PAGE_SIZE = 10;

const ENTITY_OPTIONS = [
  { value: 'crop', label: 'Crop (ফসল)' },
  { value: 'variety', label: 'Variety (জাত)' },
  { value: 'disease', label: 'Disease (রোগবালাই)' },
];

const STATUS_OPTIONS = [
  { value: 'Draft', label: 'Draft' },
  { value: 'Submitted', label: 'Submitted' },
  { value: 'Expert Review', label: 'Expert Review' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Published', label: 'Published' },
  { value: 'Rejected', label: 'Rejected' },
];

const PIPELINE_STEPS = ['Draft', 'Submitted', 'Expert Review', 'Approved', 'Published'];

export default function AdminReviewsPage() {
  const { data: reviewsRaw, isLoading } = useGetContentReviewsQuery();
  const reviews: any[] = Array.isArray(reviewsRaw) ? reviewsRaw : (reviewsRaw as any)?.data || [];
  const [createReview, { isLoading: creating }] = useCreateContentReviewMutation();
  const [updateStatus] = useUpdateContentReviewStatusMutation();

  const [createOpen, setCreateOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<any | null>(null);
  const [entityType, setEntityType] = useState('crop');
  const [titleBn, setTitleBn] = useState('');
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const paged = reviews.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBn.trim()) return;
    try {
      await createReview({ entityType, titleBn: titleBn.trim() }).unwrap();
      setTitleBn('');
      setCreateOpen(false);
      notify('নতুন কনটেন্ট রিভিউ ওয়ার্কফ্লো যোগ হয়েছে।');
    } catch (err: any) {
      notify(err?.data?.message || 'যোগ করা যায়নি।');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateStatus({ id, status }).unwrap();
      if (previewItem?._id === id) setPreviewItem({ ...previewItem, status });
      notify(`স্ট্যাটাস '${status}' করা হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'স্ট্যাটাস আপডেট হয়নি।');
    }
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900">
          {feedback}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-black text-slate-900">
              <ClipboardCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              কৃষি কনটেন্ট রিভিউ তালিকা
              <Badge variant="success" className="tabular-nums">{formatBnNumber(reviews.length)}</Badge>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">বিশেষজ্ঞ যাচাই ও পাবলিশ ওয়ার্কফ্লো প্রিভিউ</p>
          </div>
          <Button onClick={() => setCreateOpen(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন রিভিউ এন্ট্রি
          </Button>
        </div>

        {isLoading ? (
          <p className="p-6 text-center text-xs text-slate-500">লোড হচ্ছে...</p>
        ) : paged.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-500">কোনো রিভিউ আইটেম পাওয়া যায়নি।</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {paged.map((r: any) => (
              <div key={r._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{r.titleBn}</p>
                    <Badge variant="outline">{r.entityType}</Badge>
                    <Badge variant={r.status === 'Published' ? 'success' : r.status === 'Rejected' ? 'destructive' : 'secondary'}>
                      {r.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <div className="w-44">
                    <SearchableSelect value={r.status} onChange={(val) => handleStatusChange(r._id, val)} placeholder="স্ট্যাটাস" options={STATUS_OPTIONS} />
                  </div>
                  <Button variant="outline" size="icon" onClick={() => setPreviewItem(r)} aria-label={`${r.titleBn} লাইভ প্রিভিউ`} title="লাইভ প্রিভিউ">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
          <Pagination page={page} pageSize={PAGE_SIZE} total={reviews.length} onPageChange={setPage} />
        </div>
      </section>

      {/* Create Review Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>নতুন কনটেন্ট রিভিউ এন্ট্রি</DialogTitle>
            <DialogDescription>বিশেষজ্ঞ যাচাইয়ের জন্য নতুন ফসল, জাত বা রোগের তথ্য জমা দিন।</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="flex flex-1 flex-col overflow-hidden">
            <DialogBody className="space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">কনটেন্টের ধরন</label>
                <SearchableSelect value={entityType} onChange={setEntityType} placeholder="ধরন" options={ENTITY_OPTIONS} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">বাংলা শিরোনাম</label>
                <Input required placeholder="যেমন: বোরো ধান তথ্য যাচাই" value={titleBn} onChange={(e) => setTitleBn(e.target.value)} />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)} className="w-full sm:w-auto">বাতিল</Button>
              <Button type="submit" disabled={creating} className="w-full sm:w-auto">
                {creating ? 'যোগ হচ্ছে...' : 'যোগ করুন'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Eye Live Preview Modal */}
      <Dialog open={!!previewItem} onOpenChange={(open) => !open && setPreviewItem(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              লাইভ ভেরিফিকেশন ব্যাজ ও ওয়ার্কফ্লো প্রিভিউ
            </DialogTitle>
            <DialogDescription>Published হলে কৃষক গাইডের উপরে এই ভেরিফায়েড ব্যাজটি এভাবে প্রদর্শিত হবে।</DialogDescription>
          </DialogHeader>
          {previewItem && (
            <>
              <DialogBody className="space-y-4">
                <div className="rounded-2xl border border-dashed border-slate-300 bg-[#f6faf7] p-4 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">কৃষকের স্ক্রিন প্রিভিউ</p>
                  <div className="rounded-xl border border-emerald-200 bg-white p-3.5 shadow-2xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {previewItem.status === 'Published' ? 'বিশেষজ্ঞ যাচাইকৃত (লাইভ)' : `বর্তমান ধাপ: ${previewItem.status}`}
                      </span>
                      <Badge variant="outline">{previewItem.entityType}</Badge>
                    </div>
                    <p className="text-sm font-black text-slate-900">{previewItem.titleBn}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">পাবলিশিং ধাপসমূহ</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PIPELINE_STEPS.map((step) => (
                      <Badge key={step} variant={previewItem.status === step ? 'success' : 'secondary'}>
                        {step}
                      </Badge>
                    ))}
                  </div>
                </div>
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onClick={() => setPreviewItem(null)} className="w-full sm:w-auto">বন্ধ করুন</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
