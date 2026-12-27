'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { ImageUploadField } from '@/components/ImageUploadField';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export interface GrowthStageItem {
  stage?: string;
  nameBn: string;
  dayStart: number;
  dayEnd: number;
  guidanceBn: string;
  imageUrl: string;
}

interface AdminCropGrowthStagesSectionProps {
  stages: GrowthStageItem[];
  onChange: (next: GrowthStageItem[]) => void;
}

export function AdminCropGrowthStagesSection({
  stages,
  onChange,
}: AdminCropGrowthStagesSectionProps) {
  const [expanded, setExpanded] = useState(false);

  const updateStage = (idx: number, patch: Partial<GrowthStageItem>) => {
    onChange(stages.map((st, i) => (i === idx ? { ...st, ...patch } : st)));
  };

  const addStage = () => {
    const lastEnd = stages.length ? Number(stages[stages.length - 1].dayEnd) || 0 : 0;
    onChange([
      ...stages,
      {
        stage: `Stage-${stages.length + 1}`,
        nameBn: '',
        dayStart: lastEnd + 1,
        dayEnd: lastEnd + 30,
        guidanceBn: '',
        imageUrl: '',
      },
    ]);
    setExpanded(true);
  };

  const removeStage = (idx: number) => {
    onChange(stages.filter((_, i) => i !== idx));
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 text-left text-xs font-bold text-slate-800"
        >
          <span>ফসলের বৃদ্ধি ধাপসমূহ (ছবি ও বিবরণ)</span>
          <Badge variant="success">{stages.length}টি ধাপ</Badge>
          {expanded ? <ChevronUp className="h-3.5 w-3.5 text-slate-500" /> : <ChevronDown className="h-3.5 w-3.5 text-slate-500" />}
        </button>
        <Button type="button" variant="outline" size="sm" onClick={addStage}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          ধাপ যোগ করুন
        </Button>
      </div>

      {expanded && (
        <div className="space-y-3 pt-1">
          {stages.length === 0 ? (
            <p className="text-xs text-slate-500">এখনো কোনো বৃদ্ধি ধাপ যোগ করা হয়নি।</p>
          ) : (
            stages.map((st, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-800">ধাপ {idx + 1}</span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={() => removeStage(idx)}
                    aria-label={`ধাপ ${idx + 1} মুছুন`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">ধাপের নাম (বাংলায়)</label>
                    <Input
                      required
                      placeholder="যেমন: চারা রোপণ ও প্রাথমিক যত্ন"
                      value={st.nameBn}
                      onChange={(e) => updateStage(idx, { nameBn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">শুরু (দিন)</label>
                    <Input
                      type="number"
                      min="1"
                      value={st.dayStart}
                      onChange={(e) => updateStage(idx, { dayStart: Number(e.target.value) || 1 })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">শেষ (দিন)</label>
                    <Input
                      type="number"
                      min="1"
                      value={st.dayEnd}
                      onChange={(e) => updateStage(idx, { dayEnd: Number(e.target.value) || 30 })}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">করণীয় ও বিবরণ (বাংলায়)</label>
                  <Textarea
                    rows={2}
                    placeholder="এই ধাপে সেচ, সার বা পরিচর্যার নির্দেশনা..."
                    value={st.guidanceBn}
                    onChange={(e) => updateStage(idx, { guidanceBn: e.target.value })}
                  />
                </div>
                <ImageUploadField
                  label={`ধাপ ${idx + 1}-এর ছবি (Cloudinary)`}
                  folder="smart-krishi/stages"
                  value={st.imageUrl}
                  onChange={(url) => updateStage(idx, { imageUrl: url })}
                />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
