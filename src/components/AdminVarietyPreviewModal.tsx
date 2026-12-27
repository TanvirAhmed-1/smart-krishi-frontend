'use client';

import Link from 'next/link';
import { ArrowUpRight, Clock, Eye, GlobeLock, MapPin, Pencil, ShieldCheck, Sprout } from 'lucide-react';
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

interface AdminVarietyPreviewModalProps {
  variety: any | null;
  cropNameBn?: string;
  onClose: () => void;
  onEdit: (variety: any) => void;
  onToggleStatus: (variety: any, nextActive: boolean) => void;
}

export function AdminVarietyPreviewModal({
  variety,
  cropNameBn,
  onClose,
  onEdit,
  onToggleStatus,
}: AdminVarietyPreviewModalProps) {
  const active = variety ? String(variety.status || 'Published').toLowerCase() === 'published' : false;
  const score = Number(variety?.diseaseResistanceScore) || 3;
  const stars = '★'.repeat(Math.min(5, Math.max(1, score))) + '☆'.repeat(Math.max(0, 5 - score));
  const diseases: string[] = Array.isArray(variety?.resistantDiseasesBn)
    ? variety.resistantDiseasesBn
    : [];

  return (
    <Dialog open={!!variety} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            লাইভ প্রিভিউ — ফসলের জাত ও রোগ প্রতিরোধ
          </DialogTitle>
          <DialogDescription>
            Active করলে কৃষকরা “জাত তুলনা” পেজে এই জাতের ফলন ও রোগ প্রতিরোধ ক্ষমতা এভাবে দেখবেন।
          </DialogDescription>
        </DialogHeader>

        {variety && (
          <>
            <DialogBody className="space-y-4">
              <div
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                  active ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/70'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">
                    {active ? 'এখন লাইভ আছে (জাত তুলনা পেজে দৃশ্যমান)' : 'ড্রাফট মোড (লাইভ পেজে লুকানো আছে)'}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {active ? 'কৃষকরা অন্য জাতের সাথে এর তুলনা দেখতে পারছেন' : 'সুইচ অন করলেই পাবলিক সাইটে যুক্ত হবে'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={active ? 'success' : 'warning'}>{active ? 'Active' : 'Inactive'}</Badge>
                  <Switch
                    checked={active}
                    onCheckedChange={(checked) => onToggleStatus(variety, checked)}
                    aria-label="লাইভ স্ট্যাটাস পরিবর্তন"
                  />
                </div>
              </div>

              {/* Farmer Variety Comparison Preview Card */}
              <div className="rounded-2xl border border-dashed border-slate-300 bg-[#f6faf7] p-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  কৃষকের স্ক্রিন প্রিভিউ (Live Variety Card)
                </p>

                <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-start gap-3.5">
                    {variety.imageUrl ? (
                      <img
                        src={variety.imageUrl}
                        alt={variety.nameBn}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover ring-1 ring-emerald-200"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-base font-black text-emerald-800">
                        {variety.nameBn?.slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline">{cropNameBn || variety.cropSlug}</Badge>
                        {variety.code && <Badge variant="secondary">{variety.code}</Badge>}
                      </div>
                      <h3 className="mt-1 text-base font-black text-slate-900">{variety.nameBn}</h3>
                      <p className="text-xs text-slate-500">
                        {variety.name} • {variety.developedBy || 'BARI / BRRI'}
                        {variety.releaseYear ? ` (${formatBnNumber(variety.releaseYear)})` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center tabular-nums">
                    <div>
                      <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                        <Sprout className="h-3 w-3 text-emerald-700" aria-hidden="true" /> ফলন
                      </p>
                      <p className="mt-0.5 text-sm font-black text-emerald-900">
                        {formatBnNumber(variety.yieldPotentialTonHa)} টন/হেঃ
                      </p>
                    </div>
                    <div className="border-x border-slate-200/80 px-1">
                      <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                        <Clock className="h-3 w-3 text-sky-700" aria-hidden="true" /> জীবনকাল
                      </p>
                      <p className="mt-0.5 text-sm font-black text-slate-900">
                        {formatBnNumber(variety.durationDays)} দিন
                      </p>
                    </div>
                    <div>
                      <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                        <ShieldCheck className="h-3 w-3 text-emerald-700" aria-hidden="true" /> রোগ প্রতিরোধ
                      </p>
                      <p className="mt-0.5 text-xs font-black text-emerald-800">
                        {formatBnNumber(score)}/৫ ({stars})
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    {diseases.length > 0 && (
                      <div>
                        <span className="font-bold text-slate-700">প্রতিরোধী রোগ: </span>
                        <span className="text-slate-600">{diseases.join(', ')}</span>
                      </div>
                    )}
                    {variety.climateToleranceBn && (
                      <div>
                        <span className="font-bold text-slate-700">জলবায়ু সহিষ্ণুতা: </span>
                        <span className="text-slate-600">{variety.climateToleranceBn}</span>
                      </div>
                    )}
                    {variety.suitableRegionsBn && (
                      <div className="flex items-start gap-1 text-slate-600">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                        <span>
                          <b className="text-slate-700">উপযোগী এলাকা:</b>{' '}
                          {Array.isArray(variety.suitableRegionsBn)
                            ? variety.suitableRegionsBn.join(', ')
                            : variety.suitableRegionsBn}
                        </span>
                      </div>
                    )}
                    {variety.specialNotesBn && (
                      <p className="rounded-lg bg-emerald-50/60 px-3 py-2 text-slate-700">
                        {variety.specialNotesBn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </DialogBody>

            <DialogFooter>
              <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
                বন্ধ করুন
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  const target = variety;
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
                  href={`/varieties?crop=${variety.cropSlug}`}
                  target="_blank"
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 sm:w-auto"
                >
                  লাইভ তুলনা দেখুন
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
