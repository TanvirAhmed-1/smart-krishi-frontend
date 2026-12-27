'use client';

import { useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Sprout, Trash2 } from 'lucide-react';
import { AdminCropModal, CropFormState, EMPTY_CROP_FORM } from '@/components/AdminCropModal';
import { AdminCropPreviewModal } from '@/components/AdminCropPreviewModal';
import { EMPTY_SEO_FIELDS } from '@/components/AdminSeoFieldsSection';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Switch } from '@/components/ui/switch';
import { formatBdt, formatBnNumber } from '@/lib/api';
import {
  useCreateCropMutation,
  useDeleteCropMutation,
  useUpdateCropMutation,
} from '@/redux/features/admin/adminApi';
import { useGetCropCategoriesQuery, useGetCropsQuery } from '@/redux/features/crops/cropsApi';

const PAGE_SIZE = 10;
const EMPTY_FORM = EMPTY_CROP_FORM;

export default function AdminCropsPage() {
  const { data: categoriesRaw } = useGetCropCategoriesQuery({ includeInactive: true });
  const { data: cropsRaw, isLoading } = useGetCropsQuery({ includeInactive: true });
  const categories: any[] = Array.isArray(categoriesRaw) ? categoriesRaw : (categoriesRaw as any)?.data || [];
  const crops: any[] = Array.isArray(cropsRaw) ? cropsRaw : (cropsRaw as any)?.data || [];
  const [createCrop, { isLoading: creating }] = useCreateCropMutation();
  const [updateCrop, { isLoading: updating }] = useUpdateCropMutation();
  const [deleteCrop] = useDeleteCropMutation();

  const [open, setOpen] = useState(false);
  const [previewCrop, setPreviewCrop] = useState<any | null>(null);
  const [form, setForm] = useState<CropFormState>(EMPTY_FORM);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crops.filter((c: any) => {
      const active = c.isActive !== false;
      if (categoryFilter && c.categorySlug !== categoryFilter) return false;
      if (statusFilter === 'active' && !active) return false;
      if (statusFilter === 'inactive' && active) return false;
      if (!q) return true;
      return (
        c.nameBn?.toLowerCase().includes(q) ||
        c.nameEn?.toLowerCase().includes(q) ||
        c.slug?.toLowerCase().includes(q)
      );
    });
  }, [crops, search, categoryFilter, statusFilter]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 5000);
  };

  const openCreate = () => {
    setEditingSlug(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (c: any) => {
    setEditingSlug(c.slug);
    setForm({
      slug: c.slug,
      nameBn: c.nameBn,
      nameEn: c.nameEn,
      scientificName: c.scientificName || '',
      categorySlug: c.categorySlug || 'vegetable',
      seasons: (c.seasons || []).join(', '),
      durationMin: String(c.durationDays?.min ?? 90),
      durationMax: String(c.durationDays?.max ?? 120),
      yieldMin: String(c.expectedYieldTonPerHa?.min ?? 10),
      yieldMax: String(c.expectedYieldTonPerHa?.max ?? 20),
      costPerHa: String(c.estimatedCostBdtPerHa ?? 90000),
      descriptionBn: c.descriptionBn || '',
      imageUrl: c.imageUrl || '',
      landPreparationImagesText: Array.isArray(c.landPreparationImages)
        ? c.landPreparationImages.join('\n')
        : c.landPreparationImageUrl || '',
      growthStages: Array.isArray(c.growthStages)
        ? c.growthStages.map((s: any) => ({
            stage: s.stage || '',
            nameBn: s.nameBn || '',
            dayStart: Number(s.dayStart) || 1,
            dayEnd: Number(s.dayEnd) || 30,
            guidanceBn: s.guidanceBn || s.descriptionBn || '',
            imageUrl: s.imageUrl || '',
          }))
        : [],
      isActive: c.isActive !== false,
      seo: {
        ...EMPTY_SEO_FIELDS,
        ...(c.seo || {}),
        keywords: Array.isArray(c.seo?.keywords) ? c.seo.keywords.join(', ') : c.seo?.keywords || '',
      },
    });
    setOpen(true);
  };

  const handleToggleStatus = async (c: any, nextActive: boolean) => {
    try {
      await updateCrop({ slug: c.slug, body: { isActive: nextActive } }).unwrap();
      if (previewCrop?.slug === c.slug) setPreviewCrop({ ...c, isActive: nextActive });
      notify(`'${c.nameBn}' এখন ${nextActive ? 'Active (পাবলিশ)' : 'Inactive (ড্রাফট)'} করা হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'স্ট্যাটাস পরিবর্তন করা যায়নি।');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const catObj = categories.find((c: any) => c.slug === form.categorySlug);
    const lpList = form.landPreparationImagesText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const body = {
      slug: form.slug,
      nameBn: form.nameBn,
      nameEn: form.nameEn,
      scientificName: form.scientificName,
      categorySlug: form.categorySlug,
      category: catObj?.nameEn || 'Vegetable',
      categoryBn: catObj?.nameBn || 'সবজি',
      seasons: form.seasons.split(',').map((s) => s.trim()).filter(Boolean),
      durationDays: { min: Number(form.durationMin), max: Number(form.durationMax) },
      expectedYieldTonPerHa: { min: Number(form.yieldMin), max: Number(form.yieldMax) },
      estimatedCostBdtPerHa: Number(form.costPerHa),
      descriptionBn: form.descriptionBn,
      imageUrl: form.imageUrl,
      landPreparationImages: lpList,
      ...(lpList[0] ? { landPreparationImageUrl: lpList[0] } : {}),
      growthStages: form.growthStages,
      isActive: form.isActive,
      seo: {
        ...form.seo,
        keywords: form.seo.keywords.split(',').map((k) => k.trim()).filter(Boolean),
      },
    };

    try {
      if (editingSlug) {
        await updateCrop({ slug: editingSlug, body }).unwrap();
        notify(`ফসল '${form.nameBn}' আপডেট হয়েছে।`);
      } else {
        await createCrop(body).unwrap();
        notify(`নতুন ফসল '${form.nameBn}' যুক্ত হয়েছে (${form.isActive ? 'Active' : 'Inactive'})।`);
      }
      setOpen(false);
      setEditingSlug(null);
      setForm(EMPTY_FORM);
    } catch (err: any) {
      notify(err?.data?.message || 'ফসল সেভ করা যায়নি।');
    }
  };

  const handleDelete = async (slug: string, nameBn: string) => {
    if (!window.confirm(`আপনি কি '${nameBn}' ফসলটি মুছে ফেলতে চান?`)) return;
    try {
      await deleteCrop(slug).unwrap();
      notify(`ফসল '${nameBn}' মুছে ফেলা হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'ফসল মুছা যায়নি।');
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
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-black text-slate-900">
              <Sprout className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>সকল ফসল ব্যবস্থাপনা</span>
              <Badge variant="success" className="tabular-nums">{formatBnNumber(filtered.length)}</Badge>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">Active করলে পাবলিক সাইটে পাবলিশ হবে, Inactive থাকলে ড্রাফট থাকবে</p>
          </div>
          <Button onClick={openCreate} className="w-full shrink-0 sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন ফসল
          </Button>
        </div>

        <div className="flex flex-col gap-2.5 border-b border-slate-100 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="ফসল খুঁজুন..."
              className="bg-white pl-9 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <div className="w-full sm:w-36">
              <SearchableSelect
                value={statusFilter}
                onChange={(val) => { setStatusFilter(val); setPage(1); }}
                placeholder="সব স্ট্যাটাস"
                options={[
                  { value: '', label: 'সব স্ট্যাটাস' },
                  { value: 'active', label: 'Active (লাইভ)' },
                  { value: 'inactive', label: 'Inactive (ড্রাফট)' },
                ]}
              />
            </div>
            <div className="w-full sm:w-44">
              <SearchableSelect
                value={categoryFilter}
                onChange={(val) => { setCategoryFilter(val); setPage(1); }}
                placeholder="সব ক্যাটাগরি"
                searchPlaceholder="ক্যাটাগরি খুঁজুন..."
                options={[{ value: '', label: 'সব ক্যাটাগরি' }, ...categories.map((c: any) => ({ value: c.slug, label: c.nameBn }))]}
              />
            </div>
          </div>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {isLoading ? (
            <p className="p-6 text-center text-xs text-slate-500">লোড হচ্ছে...</p>
          ) : paged.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">কোনো ফসল পাওয়া যায়নি।</p>
          ) : (
            paged.map((c: any) => {
              const active = c.isActive !== false;
              return (
                <div key={c.slug} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {c.imageUrl ? (
                        <img src={c.imageUrl} alt={c.nameBn} className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-slate-200" />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-black text-emerald-700">
                          {c.nameBn?.slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{c.nameBn}</p>
                        <p className="truncate text-xs text-slate-500">{c.nameEn} • {c.categoryBn || c.category}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button variant="outline" size="icon" onClick={() => setPreviewCrop(c)} aria-label={`${c.nameBn} লাইভ প্রিভিউ`} title="লাইভ প্রিভিউ"><Eye className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                      <Button variant="outline" size="icon" onClick={() => openEdit(c)} aria-label={`${c.nameBn} এডিট করুন`}><Pencil className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDelete(c.slug, c.nameBn)} aria-label={`${c.nameBn} মুছুন`}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
                    <span>ফলন: <b>{formatBnNumber(c.expectedYieldTonPerHa?.min)}–{formatBnNumber(c.expectedYieldTonPerHa?.max)}</b> টন/হেঃ</span>
                    <span>খরচ: <b>{c.estimatedCostBdtPerHa ? formatBdt(c.estimatedCostBdtPerHa) : '—'}</b></span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span className="text-xs font-medium text-slate-600">পাবলিশ স্ট্যাটাস</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={active ? 'success' : 'secondary'}>{active ? 'Active' : 'Inactive'}</Badge>
                      <Switch checked={active} onCheckedChange={(checked) => handleToggleStatus(c, checked)} aria-label={`${c.nameBn} স্ট্যাটাস`} />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Data Table (md+) */}
        <div tabIndex={0} role="region" aria-label="ফসল তালিকা" className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr className="border-b border-slate-200/80">
                <th className="px-5 py-3">ফসল</th>
                <th className="px-4 py-3">ক্যাটাগরি</th>
                <th className="px-4 py-3">ফলন ও সময়কাল</th>
                <th className="px-4 py-3">খরচ/হেঃ</th>
                <th className="px-4 py-3">স্ট্যাটাস (পাবলিশ)</th>
                <th className="px-5 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-xs text-slate-500">লোড হচ্ছে...</td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-xs text-slate-500">কোনো ফসল পাওয়া যায়নি।</td></tr>
              ) : (
                paged.map((c: any) => {
                  const active = c.isActive !== false;
                  return (
                    <tr key={c.slug} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {c.imageUrl ? (
                            <img src={c.imageUrl} alt={c.nameBn} className="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-slate-200" />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-black text-emerald-700">
                              {c.nameBn?.slice(0, 2)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900">{c.nameBn}</p>
                            <p className="text-xs text-slate-500">{c.nameEn}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{c.categoryBn || c.category}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums">
                        <p className="font-bold text-slate-900">
                          {formatBnNumber(c.expectedYieldTonPerHa?.min)}–{formatBnNumber(c.expectedYieldTonPerHa?.max)} টন/হেঃ
                        </p>
                        <p className="text-slate-500">
                          {formatBnNumber(c.durationDays?.min)}–{formatBnNumber(c.durationDays?.max)} দিন
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-slate-800 tabular-nums">
                        {c.estimatedCostBdtPerHa ? formatBdt(c.estimatedCostBdtPerHa) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Switch
                            checked={active}
                            onCheckedChange={(checked) => handleToggleStatus(c, checked)}
                            aria-label={`${c.nameBn} স্ট্যাটাস পরিবর্তন`}
                          />
                          <Badge variant={active ? 'success' : 'secondary'}>
                            {active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button variant="outline" size="icon" onClick={() => setPreviewCrop(c)} aria-label={`${c.nameBn} লাইভ প্রিভিউ`} title="লাইভ প্রিভিউ"><Eye className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                          <Button variant="outline" size="icon" onClick={() => openEdit(c)} aria-label={`${c.nameBn} এডিট করুন`} title="এডিট করুন"><Pencil className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                          <Button variant="destructive" size="icon" onClick={() => handleDelete(c.slug, c.nameBn)} aria-label={`${c.nameBn} মুছুন`} title="মুছুন"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
          <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
        </div>
      </section>

      <AdminCropModal
        open={open}
        onOpenChange={setOpen}
        editingSlug={editingSlug}
        form={form}
        setForm={setForm}
        categories={categories}
        saving={creating || updating}
        onSubmit={handleSubmit}
      />
      <AdminCropPreviewModal
        crop={previewCrop}
        onClose={() => setPreviewCrop(null)}
        onEdit={openEdit}
        onToggleStatus={handleToggleStatus}
      />
    </div>
  );
}
