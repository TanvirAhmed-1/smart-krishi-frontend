'use client';

import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Eye, MapPin, TrendingUp } from 'lucide-react';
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
import { formatBdt, formatBnNumber } from '@/lib/api';

interface AdminPricePreviewModalProps {
  record: any | null;
  cropNameBn?: string;
  onClose: () => void;
}

export function AdminPricePreviewModal({
  record,
  cropNameBn,
  onClose,
}: AdminPricePreviewModalProps) {
  return (
    <Dialog open={!!record} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            লাইভ প্রিভিউ — কৃষকের বাজারদর কার্ড
          </DialogTitle>
          <DialogDescription>
            “বাজারদর ও লাভের হিসাব” পেজে কৃষক এই বছরের বাজারদরটি কেজি ও মণ (৪০ কেজি) হিসেবে ঠিক এভাবে দেখবেন।
          </DialogDescription>
        </DialogHeader>

        {record && (
          <>
            <DialogBody className="space-y-4">
              <div className="rounded-2xl border border-dashed border-slate-300 bg-[#f6faf7] p-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  কৃষকের স্ক্রিন প্রিভিউ (Live Price Card)
                </p>

                <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-slate-900">
                          {cropNameBn || record.cropSlug}
                        </h3>
                        <Badge variant="outline" className="tabular-nums">
                          {formatBnNumber(record.year)} • {record.season}
                        </Badge>
                      </div>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        {record.region} ({record.priceType || 'FARMGATE'})
                      </p>
                    </div>
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {record.verifiedStatus}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center tabular-nums">
                    <div>
                      <p className="text-[11px] text-slate-500">সর্বনিম্ন দর</p>
                      <p className="mt-0.5 text-sm font-extrabold text-slate-800">
                        {formatBdt(record.minPriceBdtPerKg)}/কেজি
                      </p>
                      <p className="text-[11px] text-slate-500">
                        ({formatBdt(Math.round(record.minPriceBdtPerKg * 40))}/মণ)
                      </p>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 py-1.5">
                      <p className="flex items-center justify-center gap-1 text-[11px] font-bold text-emerald-800">
                        <TrendingUp className="h-3 w-3" aria-hidden="true" /> গড় বিক্রয়মূল্য
                      </p>
                      <p className="mt-0.5 text-base font-black text-emerald-900">
                        {formatBdt(record.avgPriceBdtPerKg)}/কেজি
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-800">
                        ({formatBdt(Math.round(record.avgPriceBdtPerKg * 40))}/মণ)
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">সর্বোচ্চ দর</p>
                      <p className="mt-0.5 text-sm font-extrabold text-slate-800">
                        {formatBdt(record.maxPriceBdtPerKg)}/কেজি
                      </p>
                      <p className="text-[11px] text-slate-500">
                        ({formatBdt(Math.round(record.maxPriceBdtPerKg * 40))}/মণ)
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    তথ্যসূত্র: <b className="text-slate-700">{record.sourceName || 'DAM / BBS Official'}</b>
                  </p>
                </div>
              </div>
            </DialogBody>

            <DialogFooter>
              <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
                বন্ধ করুন
              </Button>
              <Link
                href={`/market-profit?crop=${record.cropSlug}`}
                target="_blank"
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 sm:w-auto"
              >
                বাজারদর পেজে দেখুন
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
