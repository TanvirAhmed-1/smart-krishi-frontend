'use client';

import Link from 'next/link';
import { ArrowUpRight, Clock, Eye, GlobeLock, Pencil, Sprout, Wallet } from 'lucide-react';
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
import { formatBdt, formatBnNumber, formatSeasonsListBn } from '@/lib/api';

interface AdminCropPreviewModalProps {
  crop: any | null;
  onClose: () => void;
  onEdit: (crop: any) => void;
  onToggleStatus: (crop: any, nextActive: boolean) => void;
}

export function AdminCropPreviewModal({
  crop,
  onClose,
  onEdit,
  onToggleStatus,
}: AdminCropPreviewModalProps) {
  const active = crop ? crop.isActive !== false : false;

  return (
    <Dialog open={!!crop} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            লাইভ প্রিভিউ — ফসল কার্ড
          </DialogTitle>
          <DialogDescription>
            Active করলে কৃষকরা ফসল তালিকায় এবং বিস্তারিত গাইডে এই ফসলটি ঠিক এভাবে দেখবেন।
          </DialogDescription>
        </DialogHeader>

        {crop && (
          <>
            <DialogBody className="space-y-4">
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
                    {active ? 'কৃষকরা এই ফসলের চাষ গাইড ও লাভের হিসাব দেখতে পারছেন' : 'সুইচ অন করলেই পাবলিক সাইটে চলে যাবে'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={active ? 'success' : 'warning'}>{active ? 'Active' : 'Inactive'}</Badge>
                  <Switch
                    checked={active}
                    onCheckedChange={(checked) => onToggleStatus(crop, checked)}
                    aria-label="লাইভ স্ট্যাটাস পরিবর্তন"
                  />
                </div>
              </div>

              {/* Authentic Farmer Crop Card Preview */}
              <div className="rounded-2xl border border-dashed border-slate-300 bg-[#f6faf7] p-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  কৃষকের স্ক্রিন প্রিভিউ (Live Crop Card)
                </p>

                <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-emerald-100">
                    {crop.imageUrl ? (
                      <img src={crop.imageUrl} alt={crop.nameBn} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-800 to-teal-700 text-2xl font-extrabold text-white">
                        {crop.nameBn}
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/60 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-950 shadow-xs">
                      {crop.categoryBn || crop.category || 'ফসল'}
                    </span>
                    <span className="absolute right-3 top-3 rounded-full bg-emerald-950/85 px-2.5 py-0.5 text-[11px] font-bold text-emerald-50">
                      {formatSeasonsListBn(crop.seasons || []) || 'সারা বছর'}
                    </span>
                    <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                      <Clock className="h-3 w-3 text-amber-300" aria-hidden="true" />
                      {formatBnNumber(crop.durationDays?.min ?? 90)}–{formatBnNumber(crop.durationDays?.max ?? 120)} দিন
                    </span>
                  </div>

                  <div className="space-y-3 p-4">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">
                        {crop.nameBn}{' '}
                        <span className="text-xs font-semibold text-slate-500">({crop.nameEn})</span>
                      </h3>
                      {crop.scientificName && (
                        <p className="text-[11px] italic text-slate-400">{crop.scientificName}</p>
                      )}
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {crop.descriptionBn || 'এই ফসলের সংক্ষিপ্ত বিবরণ এখনো যোগ করা হয়নি।'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs tabular-nums">
                      <div>
                        <p className="flex items-center gap-1 text-[11px] text-slate-500">
                          <Sprout className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                          সম্ভাব্য ফলন
                        </p>
                        <p className="mt-0.5 font-extrabold text-emerald-900">
                          {formatBnNumber(crop.expectedYieldTonPerHa?.min ?? 0)}–{formatBnNumber(crop.expectedYieldTonPerHa?.max ?? 0)} টন/হেঃ
                        </p>
                      </div>
                      <div>
                        <p className="flex items-center gap-1 text-[11px] text-slate-500">
                          <Wallet className="h-3 w-3 text-amber-600" aria-hidden="true" />
                          আনুমানিক উৎপাদন খরচ
                        </p>
                        <p className="mt-0.5 font-extrabold text-slate-900">
                          {crop.estimatedCostBdtPerHa ? `${formatBdt(crop.estimatedCostBdtPerHa)}/হেঃ` : '—'}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </DialogBody>

            <DialogFooter>
              <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
                বন্ধ করুন
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  const target = crop;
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
                  href={`/crops/${crop.slug}`}
                  target="_blank"
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 sm:w-auto"
                >
                  লাইভ গাইড দেখুন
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
