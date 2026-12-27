'use client';

import { useMemo, useState } from 'react';
import { Eye, GitCompareArrows, Pencil, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { AdminVarietyModal, VarietyFormState } from '@/components/AdminVarietyModal';
import { AdminVarietyPreviewModal } from '@/components/AdminVarietyPreviewModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Switch } from '@/components/ui/switch';
import { formatBnNumber } from '@/lib/api';
import {
  useCreateVarietyMutation,
  useDeleteVarietyMutation,
  useUpdateVarietyMutation,
} from '@/redux/features/admin/adminApi';
import { useGetCropsQuery } from '@/redux/features/crops/cropsApi';
import { useGetVarietiesQuery } from '@/redux/features/varieties/varietiesApi';

const PAGE_SIZE = 10;

const EMPTY_FORM: VarietyFormState = {
  cropSlug: 'boro-rice',
  nameBn: '',
  name: '',
  code: '',
  developedBy: 'BARI / BRRI',
  releaseYear: '2020',
  durationDays: '140',
  yieldPotentialTonHa: '7.5',
  diseaseResistanceScore: '4',
  resistantDiseasesBn: '',
  climateToleranceBn: '',
  suitableRegionsBn: '',
  specialNotesBn: '',
  imageUrl: '',
  status: 'Draft',
};

export default function AdminVarietiesPage() {
  const { data: cropsRaw } = useGetCropsQuery({ includeInactive: true });
  const { data: varietiesRaw, isLoading } = useGetVarietiesQuery({ includeDrafts: true });
  const crops: any[] = Array.isArray(cropsRaw) ? cropsRaw : (cropsRaw as any)?.data || [];
  const varieties: any[] = Array.isArray(varietiesRaw) ? varietiesRaw : (varietiesRaw as any)?.data || [];
  const [createVariety, { isLoading: creating }] = useCreateVarietyMutation();
  const [updateVariety, { isLoading: updating }] = useUpdateVarietyMutation();
  const [deleteVariety] = useDeleteVarietyMutation();

  const [open, setOpen] = useState(false);
  const [previewVariety, setPreviewVariety] = useState<any | null>(null);
  const [form, setForm] = useState<VarietyFormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const cropNameMap = useMemo(() => {
    const map = new Map<string, string>();
    crops.forEach((c: any) => map.set(c.slug, c.nameBn));
    return map;
  }, [crops]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return varieties.filter((v: any) => {
      const isActive = String(v.status || 'Published').toLowerCase() === 'published';
      if (cropFilter && v.cropSlug !== cropFilter) return false;
      if (statusFilter === 'active' && !isActive) return false;
      if (statusFilter === 'inactive' && isActive) return false;
      if (!q) return true;
      return (
        v.nameBn?.toLowerCase().includes(q) ||
        v.name?.toLowerCase().includes(q) ||
        v.code?.toLowerCase().includes(q) ||
        v.cropSlug?.toLowerCase().includes(q)
      );
    });
  }, [varieties, search, cropFilter, statusFilter]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 5000);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (v: any) => {
    setEditingId(v._id);
    const isPublished = String(v.status || 'Published').toLowerCase() === 'published';
    setForm({
      cropSlug: v.cropSlug || 'boro-rice',
      nameBn: v.nameBn || '',
      name: v.name || '',
      code: v.code || '',
      developedBy: v.developedBy || 'BARI / BRRI',
      releaseYear: String(v.releaseYear ?? 2020),
      durationDays: String(v.durationDays ?? 140),
      yieldPotentialTonHa: String(v.yieldPotentialTonHa ?? 7.5),
      diseaseResistanceScore: String(v.diseaseResistanceScore ?? 4),
      resistantDiseasesBn: Array.isArray(v.resistantDiseasesBn) ? v.resistantDiseasesBn.join(', ') : '',
      climateToleranceBn: v.climateToleranceBn || '',
      suitableRegionsBn: Array.isArray(v.suitableRegionsBn) ? v.suitableRegionsBn.join(', ') : v.suitableRegionsBn || '',
      specialNotesBn: v.specialNotesBn || '',
      imageUrl: v.imageUrl || '',
      status: isPublished ? 'Published' : 'Draft',
    });
    setOpen(true);
  };

  const handleToggleStatus = async (v: any, nextActive: boolean) => {
    try {
      const nextStatus = nextActive ? 'Published' : 'Draft';
      await updateVariety({ id: v._id, body: { status: nextStatus } }).unwrap();
      if (previewVariety?._id === v._id) setPreviewVariety({ ...v, status: nextStatus });
      notify(`'${v.nameBn}' এখন ${nextActive ? 'Active (পাবলিশ)' : 'Inactive (ড্রাফট)'} করা হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'স্ট্যাটাস পরিবর্তন করা যায়নি।');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cropNameBn = cropNameMap.get(form.cropSlug) || form.cropSlug;
    const body = {
      cropSlug: form.cropSlug,
      cropNameBn,
      nameBn: form.nameBn,
      name: form.name,
      code: form.code || undefined,
      developedBy: form.developedBy,
      releaseYear: Number(form.releaseYear),
      durationDays: Number(form.durationDays),
      yieldPotentialTonHa: Number(form.yieldPotentialTonHa),
      diseaseResistanceScore: Number(form.diseaseResistanceScore),
      resistantDiseasesBn: form.resistantDiseasesBn.split(',').map((s) => s.trim()).filter(Boolean),
      climateToleranceBn: form.climateToleranceBn,
      suitableRegionsBn: form.suitableRegionsBn,
      specialNotesBn: form.specialNotesBn,
      imageUrl: form.imageUrl,
      status: form.status,
    };

    try {
      if (editingId) {
        await updateVariety({ id: editingId, body }).unwrap();
        notify(`জাত '${form.nameBn}' আপডেট হয়েছে।`);
      } else {
        await createVariety(body).unwrap();
        notify(`নতুন জাত '${form.nameBn}' যুক্ত হয়েছে (${form.status === 'Published' ? 'Active' : 'Inactive'})।`);
      }
      setOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err: any) {
      notify(err?.data?.message || 'জাত সেভ করা যায়নি।');
    }
  };

  const handleDelete = async (id: string, nameBn: string) => {
    if (!window.confirm(`আপনি কি '${nameBn}' জাতটি মুছে ফেলতে চান?`)) return;
    try {
      await deleteVariety(id).unwrap();
      notify(`জাত '${nameBn}' মুছে ফেলা হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'জাত মুছা যায়নি।');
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
              <GitCompareArrows className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>সকল জাত ও রোগ প্রতিরোধ তালিকা</span>
              <Badge variant="success" className="tabular-nums">{formatBnNumber(filtered.length)}</Badge>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">Active করলে পাবলিক জাত তুলনায় পাবলিশ হবে, Inactive থাকলে ড্রাফট থাকবে</p>
          </div>
          <Button onClick={openCreate} className="w-full shrink-0 sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন জাত
          </Button>
        </div>

        <div className="flex flex-col gap-2.5 border-b border-slate-100 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="জাত বা কোড খুঁজুন..."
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
                value={cropFilter}
                onChange={(val) => { setCropFilter(val); setPage(1); }}
                placeholder="সব ফসল"
                searchPlaceholder="ফসল খুঁজুন..."
                options={[{ value: '', label: 'সব ফসল' }, ...crops.map((c: any) => ({ value: c.slug, label: c.nameBn, imageUrl: c.imageUrl }))]}
              />
            </div>
          </div>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {isLoading ? (
            <p className="p-6 text-center text-xs text-slate-500">লোড হচ্ছে...</p>
          ) : paged.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">কোনো জাত পাওয়া যায়নি।</p>
          ) : (
            paged.map((v: any) => {
              const active = String(v.status || 'Published').toLowerCase() === 'published';
              return (
                <div key={v._id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {v.imageUrl ? (
                        <img src={v.imageUrl} alt={v.nameBn} className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-slate-200" />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-black text-emerald-700">
                          {v.nameBn?.slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{v.nameBn}</p>
                        <p className="truncate text-xs text-slate-500">
                          {cropNameMap.get(v.cropSlug) || v.cropSlug} • {v.developedBy || 'BARI/BRRI'}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button variant="outline" size="icon" onClick={() => setPreviewVariety(v)} aria-label={`${v.nameBn} লাইভ প্রিভিউ`} title="লাইভ প্রিভিউ"><Eye className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                      <Button variant="outline" size="icon" onClick={() => openEdit(v)} aria-label={`${v.nameBn} এডিট করুন`}><Pencil className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDelete(v._id, v.nameBn)} aria-label={`${v.nameBn} মুছুন`}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
                    <span>ফলন: <b>{formatBnNumber(v.yieldPotentialTonHa)}</b> টন/হেঃ ({formatBnNumber(v.durationDays)} দিন)</span>
                    <Badge variant="success">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      রোগ প্রতিরোধ {formatBnNumber(v.diseaseResistanceScore)}/৫
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span className="text-xs font-medium text-slate-600">পাবলিশ স্ট্যাটাস</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={active ? 'success' : 'secondary'}>{active ? 'Active' : 'Inactive'}</Badge>
                      <Switch checked={active} onCheckedChange={(checked) => handleToggleStatus(v, checked)} aria-label={`${v.nameBn} স্ট্যাটাস`} />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Data Table (md+) */}
        <div tabIndex={0} role="region" aria-label="জাতের তালিকা" className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr className="border-b border-slate-200/80">
                <th className="px-5 py-3">জাতের নাম</th>
                <th className="px-4 py-3">ফসল</th>
                <th className="px-4 py-3">ফলন ও সময়কাল</th>
                <th className="px-4 py-3">রোগ প্রতিরোধ</th>
                <th className="px-4 py-3">স্ট্যাটাস (পাবলিশ)</th>
                <th className="px-5 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-xs text-slate-500">লোড হচ্ছে...</td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-xs text-slate-500">কোনো জাত পাওয়া যায়নি।</td></tr>
              ) : (
                paged.map((v: any) => {
                  const active = String(v.status || 'Published').toLowerCase() === 'published';
                  return (
                    <tr key={v._id} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {v.imageUrl ? (
                            <img src={v.imageUrl} alt={v.nameBn} className="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-slate-200" />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-black text-emerald-700">
                              {v.nameBn?.slice(0, 2)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900">{v.nameBn}</p>
                            <p className="text-xs text-slate-500">
                              {v.name} {v.developedBy ? `• ${v.developedBy}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{cropNameMap.get(v.cropSlug) || v.cropSlug}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums">
                        <p className="font-bold text-slate-900">{formatBnNumber(v.yieldPotentialTonHa)} টন/হেঃ</p>
                        <p className="text-slate-500">{formatBnNumber(v.durationDays)} দিন</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="success" className="tabular-nums">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatBnNumber(v.diseaseResistanceScore)}/৫
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Switch
                            checked={active}
                            onCheckedChange={(checked) => handleToggleStatus(v, checked)}
                            aria-label={`${v.nameBn} স্ট্যাটাস পরিবর্তন`}
                          />
                          <Badge variant={active ? 'success' : 'secondary'}>
                            {active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button variant="outline" size="icon" onClick={() => setPreviewVariety(v)} aria-label={`${v.nameBn} লাইভ প্রিভিউ`} title="লাইভ প্রিভিউ"><Eye className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                          <Button variant="outline" size="icon" onClick={() => openEdit(v)} aria-label={`${v.nameBn} এডিট করুন`} title="এডিট করুন"><Pencil className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                          <Button variant="destructive" size="icon" onClick={() => handleDelete(v._id, v.nameBn)} aria-label={`${v.nameBn} মুছুন`} title="মুছুন"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></Button>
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

      <AdminVarietyModal
        open={open}
        onOpenChange={setOpen}
        editingId={editingId}
        form={form}
        setForm={setForm}
        crops={crops}
        saving={creating || updating}
        onSubmit={handleSubmit}
      />
      <AdminVarietyPreviewModal
        variety={previewVariety}
        cropNameBn={previewVariety ? cropNameMap.get(previewVariety.cropSlug) : undefined}
        onClose={() => setPreviewVariety(null)}
        onEdit={openEdit}
        onToggleStatus={handleToggleStatus}
      />
    </div>
  );
}
