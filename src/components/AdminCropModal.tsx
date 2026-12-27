'use client';

import { AdminCropGrowthStagesSection, GrowthStageItem } from '@/components/AdminCropGrowthStagesSection';
import { AdminSeoFieldsSection, EMPTY_SEO_FIELDS, SeoFormFields } from '@/components/AdminSeoFieldsSection';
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
import { Textarea } from '@/components/ui/textarea';

export interface CropFormState {
  slug: string;
  nameBn: string;
  nameEn: string;
  scientificName: string;
  categorySlug: string;
  seasons: string;
  durationMin: string;
  durationMax: string;
  yieldMin: string;
  yieldMax: string;
  costPerHa: string;
  descriptionBn: string;
  imageUrl: string;
  landPreparationImagesText: string;
  growthStages: GrowthStageItem[];
  isActive: boolean;
  seo: SeoFormFields;
}

export const EMPTY_CROP_FORM: CropFormState = {
  slug: '',
  nameBn: '',
  nameEn: '',
  scientificName: '',
  categorySlug: 'vegetable',
  seasons: 'Robi',
  durationMin: '90',
  durationMax: '120',
  yieldMin: '10',
  yieldMax: '20',
  costPerHa: '90000',
  descriptionBn: '',
  imageUrl: '',
  landPreparationImagesText: '',
  growthStages: [],
  isActive: false,
  seo: EMPTY_SEO_FIELDS,
};

interface AdminCropModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingSlug: string | null;
  form: CropFormState;
  setForm: React.Dispatch<React.SetStateAction<CropFormState>>;
  categories: any[];
  saving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function AdminCropModal({
  open,
  onOpenChange,
  editingSlug,
  form,
  setForm,
  categories,
  saving,
  onSubmit,
}: AdminCropModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingSlug ? `ফসল এডিট (${editingSlug})` : 'নতুন ফসল যুক্ত করুন'}</DialogTitle>
          <DialogDescription>তৈরি করার পর Active করলে পাবলিক সাইটে পাবলিশ হবে।</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-1 flex-col overflow-hidden">
          <DialogBody className="space-y-3.5">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
              <div>
                <p className="text-xs font-bold text-slate-900">পাবলিশ স্ট্যাটাস</p>
                <p className="text-[11px] text-slate-500">
                  {form.isActive ? 'Active — ইউজাররা সাইটে দেখতে পারবেন' : 'Inactive — শুধু অ্যাডমিন প্যানেলে ড্রাফট থাকবে'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={form.isActive ? 'success' : 'secondary'}>{form.isActive ? 'Active' : 'Inactive'}</Badge>
                <Switch checked={form.isActive} onCheckedChange={(checked) => setForm((p) => ({ ...p, isActive: checked }))} aria-label="পাবলিশ স্ট্যাটাস" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Slug</label>
                <Input required disabled={!!editingSlug} placeholder="e.g. tomato" value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">বাংলা নাম</label>
                <Input required placeholder="যেমন: টমেটো" value={form.nameBn} onChange={(e) => setForm((p) => ({ ...p, nameBn: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">English Name</label>
                <Input required placeholder="Tomato" value={form.nameEn} onChange={(e) => setForm((p) => ({ ...p, nameEn: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Scientific Name</label>
                <Input placeholder="Solanum lycopersicum" value={form.scientificName} onChange={(e) => setForm((p) => ({ ...p, scientificName: e.target.value }))} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">ক্যাটাগরি</label>
                <SearchableSelect
                  value={form.categorySlug}
                  onChange={(val) => setForm((p) => ({ ...p, categorySlug: val }))}
                  placeholder="ক্যাটাগরি বাছাই..."
                  searchPlaceholder="ক্যাটাগরি খুঁজুন..."
                  options={categories.map((c: any) => ({ value: c.slug, label: `${c.nameBn} (${c.nameEn})`, imageUrl: c.imageUrl }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">মৌসুম (কমা দিয়ে)</label>
                <Input placeholder="Robi, Kharif-1" value={form.seasons} onChange={(e) => setForm((p) => ({ ...p, seasons: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">খরচ (৳/হেক্টর)</label>
                <Input type="number" value={form.costPerHa} onChange={(e) => setForm((p) => ({ ...p, costPerHa: e.target.value }))} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">দিন (Min)</label>
                <Input type="number" value={form.durationMin} onChange={(e) => setForm((p) => ({ ...p, durationMin: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">দিন (Max)</label>
                <Input type="number" value={form.durationMax} onChange={(e) => setForm((p) => ({ ...p, durationMax: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">টন/হেঃ (Min)</label>
                <Input type="number" step="0.1" value={form.yieldMin} onChange={(e) => setForm((p) => ({ ...p, yieldMin: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">টন/হেঃ (Max)</label>
                <Input type="number" step="0.1" value={form.yieldMax} onChange={(e) => setForm((p) => ({ ...p, yieldMax: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">সংক্ষিপ্ত বিবরণ</label>
              <Textarea placeholder="ফসলের সংক্ষিপ্ত বিবরণ..." value={form.descriptionBn} onChange={(e) => setForm((p) => ({ ...p, descriptionBn: e.target.value }))} rows={2} />
            </div>

            <ImageUploadField label="ফসলের ছবি (Cloudinary)" value={form.imageUrl} folder="smart-krishi/crops" onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))} />

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                জমি তৈরির একাধিক ছবির URL (প্রতি লাইনে একটি URL)
              </label>
              <Textarea
                rows={3}
                placeholder="https://res.cloudinary.com/...&#10;https://res.cloudinary.com/..."
                value={form.landPreparationImagesText}
                onChange={(e) => setForm((p) => ({ ...p, landPreparationImagesText: e.target.value }))}
                className="font-mono text-xs"
              />
            </div>

            <AdminCropGrowthStagesSection
              stages={form.growthStages}
              onChange={(nextStages) => setForm((p) => ({ ...p, growthStages: nextStages }))}
            />

            <AdminSeoFieldsSection
              entityType="crop"
              slugOrPath={form.slug}
              nameBn={form.nameBn}
              nameEn={form.nameEn}
              descriptionBn={form.descriptionBn}
              seo={form.seo}
              onChange={(nextSeo) => setForm((p) => ({ ...p, seo: nextSeo }))}
            />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">বাতিল</Button>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? 'সেভ হচ্ছে...' : editingSlug ? 'আপডেট করুন' : 'যুক্ত করুন'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
