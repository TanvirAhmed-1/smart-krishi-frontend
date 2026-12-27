'use client';

import Link from 'next/link';
import { ArrowUpRight, Eye, GlobeLock, Pencil } from 'lucide-react';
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
import { Switch } from '@/components/ui/switch';
import { formatBnNumber } from '@/lib/api';

interface AdminCategoryPreviewModalProps {
  category: any | null;
  onClose: () => void;
  onEdit: (category: any) => void;
  onToggleStatus: (category: any, nextActive: boolean) => void;
}

export function AdminCategoryPreviewModal({
  category,
  onClose,
  onEdit,
  onToggleStatus,
}: AdminCategoryPreviewModalProps) {
  const active = category ? category.isActive !== false : false;

  return (
    <Dialog open={!!category} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            লাইভ প্রিভিউ — ক্যাটাগরি কার্ড
          </DialogTitle>
          <DialogDescription>
            পাবলিশ (Active) করার পর কৃষকদের হোম ও ফসল পেজে এই ক্যাটাগরিটি ঠিক এভাবে দেখাবে।
          </DialogDescription>
        </DialogHeader>

        {category && (
          <>
            <DialogBody className="space-y-4">
              {/* Live vs Draft Status Control */}
              <div
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                  active ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/70'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">
                    {active ? 'এখন লাইভ আছে (পাবলিক সাইটে দৃশ্যমান)' : 'ড্রাফট মোড (লাইভ সাইটে লুকানো আছে)'}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {active ? 'কৃষকরা এই ক্যাটাগরি ফিল্টার ব্যবহার করতে পারছেন' : 'সুইচ অন করলেই সাথে সাথে লাইভ হবে'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={active ? 'success' : 'warning'}>
                    {active ? 'Active' : 'Inactive'}
                  </Badge>
                  <Switch
                    checked={active}
                    onCheckedChange={(checked) => onToggleStatus(category, checked)}
                    aria-label="লাইভ স্ট্যাটাস পরিবর্তন"
                  />
                </div>
              </div>

              {/* Simulated Live Farmer UI Frame */}
              <div className="rounded-2xl border border-dashed border-slate-300 bg-[#f6faf7] p-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  কৃষকের স্ক্রিন প্রিভিউ (Live Card)
                </p>

                <div className="krishi-card flex items-start gap-3.5 p-4 bg-white">
                  {category.imageUrl ? (
                    <img
                      src={category.imageUrl}
                      alt={category.nameBn}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover ring-1 ring-emerald-200"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-lg font-black text-emerald-800">
                      {category.nameBn?.slice(0, 2)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {category.nameEn}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800 tabular-nums">
                        {formatBnNumber(category.cropCount ?? 0)}টি ফসল
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900">{category.nameBn}</h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {category.descriptionBn || 'কোনো সংক্ষিপ্ত বিবরণ যোগ করা হয়নি।'}
                    </p>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500">
                  লাইভ URL: <code className="rounded bg-white px-1.5 py-0.5 text-slate-700">/crops?category={category.slug}</code>
                </p>
              </div>
            </DialogBody>

            <DialogFooter>
              <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
                বন্ধ করুন
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  const target = category;
                  onClose();
                  onEdit(target);
                }}
                className="w-full sm:w-auto"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                এডিট করুন
              </Button>
              {active ? (
                <Link
                  href={`/crops?category=${category.slug}`}
                  target="_blank"
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 sm:w-auto"
                >
                  লাইভ পেজে দেখুন
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <span className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-500 sm:w-auto">
                  <GlobeLock className="h-3.5 w-3.5" aria-hidden="true" />
                  Inactive (লাইভ নয়)
                </span>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
