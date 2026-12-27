'use client';

import { useMemo, useState } from 'react';
import { Eye, FolderTree, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { AdminCategoryModal, CategoryFormState } from '@/components/AdminCategoryModal';
import { AdminCategoryPreviewModal } from '@/components/AdminCategoryPreviewModal';
import { EMPTY_SEO_FIELDS } from '@/components/AdminSeoFieldsSection';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Switch } from '@/components/ui/switch';
import { formatBnNumber } from '@/lib/api';
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from '@/redux/features/admin/adminApi';
import { useGetCropCategoriesQuery } from '@/redux/features/crops/cropsApi';

const PAGE_SIZE = 10;

const EMPTY_FORM: CategoryFormState = {
  slug: '',
  nameBn: '',
  nameEn: '',
  descriptionBn: '',
  icon: 'Sprout',
  seasonFocus: 'সারা বছর',
  displayOrder: '0',
  imageUrl: '',
  isActive: false,
  seo: EMPTY_SEO_FIELDS,
};

export default function AdminCategoriesPage() {
  const { data: categoriesRaw, isLoading } = useGetCropCategoriesQuery({ includeInactive: true });
  const categories: any[] = Array.isArray(categoriesRaw) ? categoriesRaw : (categoriesRaw as any)?.data || [];
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: updating }] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [open, setOpen] = useState(false);
  const [previewCat, setPreviewCat] = useState<any | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugEdited, setSlugEdited] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((c: any) => {
      const active = c.isActive !== false;
      if (statusFilter === 'active' && !active) return false;
      if (statusFilter === 'inactive' && active) return false;
      if (!q) return true;
      return (
        c.nameBn?.toLowerCase().includes(q) ||
        c.nameEn?.toLowerCase().includes(q) ||
        c.slug?.toLowerCase().includes(q)
      );
    });
  }, [categories, search, statusFilter]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 5000);
  };

  const openCreate = () => {
    setEditingSlug(null);
    setSlugEdited(false);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (c: any) => {
    setEditingSlug(c.slug);
    setSlugEdited(true);
    setForm({
      slug: c.slug,
      nameBn: c.nameBn,
      nameEn: c.nameEn,
      descriptionBn: c.descriptionBn || '',
      icon: c.icon || 'Sprout',
      seasonFocus: c.seasonFocus || 'সারা বছর',
      displayOrder: String(c.displayOrder ?? 0),
      imageUrl: c.imageUrl || '',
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
      await updateCategory({ slug: c.slug, body: { isActive: nextActive } }).unwrap();
      if (previewCat?.slug === c.slug) setPreviewCat({ ...c, isActive: nextActive });
      notify(`'${c.nameBn}' এখন ${nextActive ? 'Active (পাবলিশ)' : 'Inactive (ড্রাফট)'} করা হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'স্ট্যাটাস পরিবর্তন করা যায়নি।');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const seoPayload = {
      ...form.seo,
      keywords: form.seo.keywords.split(',').map((k) => k.trim()).filter(Boolean),
    };
    try {
      if (editingSlug) {
        await updateCategory({
          slug: editingSlug,
          body: {
            nameBn: form.nameBn,
            nameEn: form.nameEn,
            descriptionBn: form.descriptionBn,
            icon: form.icon,
            seasonFocus: form.seasonFocus,
            displayOrder: Number(form.displayOrder) || 0,
            imageUrl: form.imageUrl,
            isActive: form.isActive,
            seo: seoPayload,
          },
        }).unwrap();
        notify(`ক্যাটাগরি '${form.nameBn}' আপডেট হয়েছে।`);
      } else {
        await createCategory({
          ...form,
          displayOrder: Number(form.displayOrder) || 0,
          seo: seoPayload,
        }).unwrap();
        notify(`নতুন ক্যাটাগরি '${form.nameBn}' যুক্ত হয়েছে (${form.isActive ? 'Active' : 'Inactive'})।`);
      }
      setOpen(false);
      setEditingSlug(null);
      setForm(EMPTY_FORM);
    } catch (err: any) {
      notify(err?.data?.message || 'ক্যাটাগরি সেভ করা যায়নি।');
    }
  };

  const handleDelete = async (slug: string, nameBn: string) => {
    if (!window.confirm(`আপনি কি '${nameBn}' ক্যাটাগরিটি মুছে ফেলতে চান?`)) return;
    try {
      await deleteCategory(slug).unwrap();
      notify(`ক্যাটাগরি '${nameBn}' মুছে ফেলা হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'ক্যাটাগরি মুছা যায়নি।');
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
              <FolderTree className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>ফসলের ক্যাটাগরি তালিকা</span>
              <Badge variant="success" className="tabular-nums">{formatBnNumber(filtered.length)}</Badge>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">Active করলে পাবলিক সাইটে পাবলিশ হবে, Inactive থাকলে ড্রাফট থাকবে</p>
          </div>
          <Button onClick={openCreate} className="w-full shrink-0 sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন ক্যাটাগরি
          </Button>
        </div>

        <div className="flex flex-col gap-2.5 border-b border-slate-100 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="ক্যাটাগরি খুঁজুন..."
              className="bg-white pl-9 text-xs"
            />
          </div>
          <div className="w-full sm:w-40">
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
        </div>

        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {isLoading ? (
            <p className="p-6 text-center text-xs text-slate-500">লোড হচ্ছে...</p>
          ) : paged.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">কোনো ক্যাটাগরি পাওয়া যায়নি।</p>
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
                        <p className="truncate text-xs text-slate-500">
                          {c.nameEn} • <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">{c.slug}</code>
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button variant="outline" size="icon" onClick={() => setPreviewCat(c)} aria-label={`${c.nameBn} লাইভ প্রিভিউ`} title="লাইভ প্রিভিউ"><Eye className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                      <Button variant="outline" size="icon" onClick={() => openEdit(c)} aria-label={`${c.nameBn} এডিট করুন`}><Pencil className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDelete(c.slug, c.nameBn)} aria-label={`${c.nameBn} মুছুন`}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                    </div>
                  </div>
                  {c.descriptionBn && <p className="line-clamp-2 text-xs text-slate-600">{c.descriptionBn}</p>}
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
        <div tabIndex={0} role="region" aria-label="ক্যাটাগরি তালিকা" className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr className="border-b border-slate-200/80">
                <th className="px-5 py-3">ক্যাটাগরি</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">বিবরণ</th>
                <th className="px-4 py-3">স্ট্যাটাস (পাবলিশ)</th>
                <th className="px-5 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">লোড হচ্ছে...</td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">কোনো ক্যাটাগরি পাওয়া যায়নি।</td></tr>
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
                        <code className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">{c.slug}</code>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-xs text-slate-600">{c.descriptionBn || '—'}</td>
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
                          <Button variant="outline" size="icon" onClick={() => setPreviewCat(c)} aria-label={`${c.nameBn} লাইভ প্রিভিউ`} title="লাইভ প্রিভিউ"><Eye className="h-3.5 w-3.5" aria-hidden="true" /></Button>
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

      <AdminCategoryModal
        open={open}
        onOpenChange={setOpen}
        editingSlug={editingSlug}
        slugEdited={slugEdited}
        setSlugEdited={setSlugEdited}
        form={form}
        setForm={setForm}
        saving={creating || updating}
        onSubmit={handleSubmit}
      />
      <AdminCategoryPreviewModal
        category={previewCat}
        onClose={() => setPreviewCat(null)}
        onEdit={openEdit}
        onToggleStatus={handleToggleStatus}
      />
    </div>
  );
}
