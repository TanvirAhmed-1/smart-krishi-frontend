'use client';

import { ImageUploadField } from '@/components/ImageUploadField';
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
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Switch } from '@/components/ui/switch';

export interface VarietyFormState {
  cropSlug: string;
  nameBn: string;
  name: string;
  code: string;
  developedBy: string;
  releaseYear: string;
  durationDays: string;
  yieldPotentialTonHa: string;
  diseaseResistanceScore: string;
  resistantDiseasesBn: string;
  climateToleranceBn: string;
  suitableRegionsBn: string;
  specialNotesBn: string;
  imageUrl: string;
  status: 'Published' | 'Draft';
}

interface AdminVarietyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingId: string | null;
  form: VarietyFormState;
  setForm: React.Dispatch<React.SetStateAction<VarietyFormState>>;
  crops: any[];
  saving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function AdminVarietyModal({
  open,
  onOpenChange,
  editingId,
  form,
  setForm,
  crops,
  saving,
  onSubmit,
}: AdminVarietyModalProps) {
  const isActive = form.status === 'Published';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingId ? 'জাতের তথ্য এডিট করুন' : 'নতুন জাত যুক্ত করুন'}</DialogTitle>
          <DialogDescription>তৈরি করার পর Active করলে পাবলিক সাইটে পাবলিশ হবে।</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-1 flex-col overflow-hidden">
          <DialogBody className="space-y-3.5">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
              <div>
                <p className="text-xs font-bold text-slate-900">পাবলিশ স্ট্যাটাস</p>
                <p className="text-[11px] text-slate-500">
                  {isActive ? 'Active — ইউজাররা জাত তুলনা পেজে দেখতে পারবেন' : 'Inactive — শুধু অ্যাডমিন প্যানেলে ড্রাফট থাকবে'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={isActive ? 'success' : 'secondary'}>{isActive ? 'Active' : 'Inactive'}</Badge>
                <Switch
                  checked={isActive}
                  onCheckedChange={(checked) => setForm((p) => ({ ...p, status: checked ? 'Published' : 'Draft' }))}
                  aria-label="পাবলিশ স্ট্যাটাস"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">ফসল</label>
                <SearchableSelect
                  value={form.cropSlug}
                  onChange={(val) => setForm((p) => ({ ...p, cropSlug: val }))}
                  placeholder="ফসল বাছাই..."
                  searchPlaceholder="ফসল খুঁজুন..."
                  options={crops.map((c: any) => ({
                    value: c.slug,
                    label: `${c.nameBn} (${c.nameEn})`,
                    imageUrl: c.imageUrl,
                  }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">জাতের বাংলা নাম</label>
                <Input required placeholder="যেমন: বারি আলু-৭৭" value={form.nameBn} onChange={(e) => setForm((p) => ({ ...p, nameBn: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">English Name</label>
                <Input required placeholder="BARI Alu-77" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">কোড</label>
                <Input placeholder="BRRI-89" value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">সংস্থা</label>
                <Input placeholder="BARI / BRRI" value={form.developedBy} onChange={(e) => setForm((p) => ({ ...p, developedBy: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">উদ্ভাবন সাল</label>
                <Input type="number" value={form.releaseYear} onChange={(e) => setForm((p) => ({ ...p, releaseYear: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">জীবনকাল (দিন)</label>
                <Input type="number" value={form.durationDays} onChange={(e) => setForm((p) => ({ ...p, durationDays: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">ফলন (টন/হেঃ)</label>
                <Input type="number" step="0.1" value={form.yieldPotentialTonHa} onChange={(e) => setForm((p) => ({ ...p, yieldPotentialTonHa: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">রোগ স্কোর (১-৫)</label>
                <Input type="number" min="1" max="5" value={form.diseaseResistanceScore} onChange={(e) => setForm((p) => ({ ...p, diseaseResistanceScore: e.target.value }))} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">প্রতিরোধী রোগ (কমা দিয়ে)</label>
                <Input placeholder="নাবীধসা, ব্লাস্ট" value={form.resistantDiseasesBn} onChange={(e) => setForm((p) => ({ ...p, resistantDiseasesBn: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">জলবায়ু সহিষ্ণুতা</label>
                <Input placeholder="খরা ও লবণাক্ততা সহিষ্ণু" value={form.climateToleranceBn} onChange={(e) => setForm((p) => ({ ...p, climateToleranceBn: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">উপযোগী এলাকা (কমা দিয়ে)</label>
                <Input placeholder="বগুড়া, রংপুর, মুন্সীগঞ্জ" value={form.suitableRegionsBn} onChange={(e) => setForm((p) => ({ ...p, suitableRegionsBn: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">বিশেষ নোট</label>
                <Input placeholder="সংরক্ষণ ক্ষমতা ভালো" value={form.specialNotesBn} onChange={(e) => setForm((p) => ({ ...p, specialNotesBn: e.target.value }))} />
              </div>
            </div>

            <ImageUploadField label="জাতের ছবি (Cloudinary)" value={form.imageUrl} folder="smart-krishi/varieties" onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))} />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">বাতিল</Button>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? 'সেভ হচ্ছে...' : editingId ? 'আপডেট করুন' : 'যুক্ত করুন'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
