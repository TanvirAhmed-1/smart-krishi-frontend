'use client';

import { AdminSeoFieldsSection, SeoFormFields } from '@/components/AdminSeoFieldsSection';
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

export interface CategoryFormState {
  slug: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  icon: string;
  seasonFocus: string;
  displayOrder: string;
  imageUrl: string;
  isActive: boolean;
  seo: SeoFormFields;
}

const ICON_OPTIONS = [
  { value: 'Sprout', label: 'Sprout (চারা)' },
  { value: 'Wheat', label: 'Wheat (শস্য)' },
  { value: 'Leaf', label: 'Leaf (শাকপাতা)' },
  { value: 'Apple', label: 'Apple (ফলমূল)' },
  { value: 'Flame', label: 'Flame (মসলা)' },
  { value: 'Droplets', label: 'Droplets (তৈলবীজ)' },
];

const SEASON_FOCUS_OPTIONS = [
  { value: 'সারা বছর', label: 'সারা বছর' },
  { value: 'রবি (শীতকালীন)', label: 'রবি (শীতকালীন)' },
  { value: 'খরিফ-১ (গ্রীষ্মকালীন)', label: 'খরিফ-১ (গ্রীষ্মকালীন)' },
  { value: 'খরিফ-২ (বর্ষাকালীন)', label: 'খরিফ-২ (বর্ষাকালীন)' },
];

export function toCategorySlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

interface AdminCategoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingSlug: string | null;
  slugEdited: boolean;
  setSlugEdited: (edited: boolean) => void;
  form: CategoryFormState;
  setForm: React.Dispatch<React.SetStateAction<CategoryFormState>>;
  saving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function AdminCategoryModal({
  open,
  onOpenChange,
  editingSlug,
  slugEdited,
  setSlugEdited,
  form,
  setForm,
  saving,
  onSubmit,
}: AdminCategoryModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {editingSlug ? `ক্যাটাগরি এডিট (${editingSlug})` : 'নতুন ক্যাটাগরি যুক্ত করুন'}
          </DialogTitle>
          <DialogDescription>
            তৈরি করার সময় Inactive রাখলে ড্রাফট থাকবে; Active করলে সাইটে পাবলিশ হবে।
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-1 flex-col overflow-hidden">
          <DialogBody className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">পাবলিশ স্ট্যাটাস</p>
                <p className="text-[11px] text-slate-500">
                  {form.isActive
                    ? 'Active — ইউজাররা সাইটে দেখতে পারবেন'
                    : 'Inactive — শুধু অ্যাডমিন প্যানেলে থাকবে'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge variant={form.isActive ? 'success' : 'secondary'}>
                  {form.isActive ? 'Active' : 'Inactive'}
                </Badge>
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(checked) => setForm((p) => ({ ...p, isActive: checked }))}
                  aria-label="পাবলিশ স্ট্যাটাস"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">বাংলা নাম *</label>
                <Input
                  required
                  placeholder="যেমন: মসলা ফসল"
                  value={form.nameBn}
                  onChange={(e) => setForm((p) => ({ ...p, nameBn: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">English Name *</label>
                <Input
                  required
                  placeholder="e.g. Spices"
                  value={form.nameEn}
                  onChange={(e) => {
                    const nextEn = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      nameEn: nextEn,
                      slug: !editingSlug && !slugEdited ? toCategorySlug(nextEn) : prev.slug,
                    }));
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Slug <span className="font-normal text-slate-400">(English Name থেকে অটো তৈরি)</span>
                </label>
                <Input
                  required
                  disabled={!!editingSlug}
                  placeholder="যেমন: spices"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setForm((p) => ({ ...p, slug: toCategorySlug(e.target.value) }));
                  }}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">প্রধান মৌসুম</label>
                <SearchableSelect
                  value={form.seasonFocus}
                  onChange={(val) => setForm((p) => ({ ...p, seasonFocus: val }))}
                  placeholder="মৌসুম বাছাই..."
                  options={SEASON_FOCUS_OPTIONS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">আইকন</label>
                <SearchableSelect
                  value={form.icon}
                  onChange={(val) => setForm((p) => ({ ...p, icon: val }))}
                  placeholder="আইকন বাছাই..."
                  options={ICON_OPTIONS}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">ক্রম (Display Order)</label>
                <Input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.displayOrder}
                  onChange={(e) => setForm((p) => ({ ...p, displayOrder: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">সংক্ষিপ্ত বিবরণ (বাংলায়)</label>
              <Textarea
                placeholder="ক্যাটাগরির সংক্ষিপ্ত বিবরণ..."
                value={form.descriptionBn}
                onChange={(e) => setForm((p) => ({ ...p, descriptionBn: e.target.value }))}
                rows={3}
              />
            </div>

            <ImageUploadField
              label="ক্যাটাগরির ছবি (Cloudinary)"
              value={form.imageUrl}
              folder="smart-krishi/categories"
              onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
            />

            <AdminSeoFieldsSection
              entityType="category"
              slugOrPath={form.slug}
              nameBn={form.nameBn}
              nameEn={form.nameEn}
              descriptionBn={form.descriptionBn}
              seo={form.seo}
              onChange={(nextSeo) => setForm((p) => ({ ...p, seo: nextSeo }))}
            />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
              বাতিল
            </Button>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? 'সেভ হচ্ছে...' : editingSlug ? 'আপডেট করুন' : 'যুক্ত করুন'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
