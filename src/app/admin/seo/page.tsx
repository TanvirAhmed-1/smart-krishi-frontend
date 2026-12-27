'use client';

import { useMemo, useState } from 'react';
import { Globe, Loader2, Pencil, Search, Sparkles } from 'lucide-react';
import { EMPTY_SEO_FIELDS, SeoFormFields } from '@/components/AdminSeoFieldsSection';
import { AdminSeoEditorModal, SeoEditorTarget } from '@/components/AdminSeoEditorModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { formatBnNumber } from '@/lib/api';
import {
  useGenerateAdminSeoMutation,
  useGetAdminPageSeoQuery,
  useUpdateCategoryMutation,
  useUpdateCropMutation,
  useUpsertAdminPageSeoMutation,
} from '@/redux/features/admin/adminApi';
import { useGetCropCategoriesQuery, useGetCropsQuery } from '@/redux/features/crops/cropsApi';

const PAGE_SIZE = 10;

function toSeoForm(seo: any): SeoFormFields {
  return {
    metaTitle: seo?.metaTitle || '',
    metaDescription: seo?.metaDescription || '',
    keywords: Array.isArray(seo?.keywords) ? seo.keywords.join(', ') : seo?.keywords || '',
    ogTitle: seo?.ogTitle || '',
    ogDescription: seo?.ogDescription || '',
    ogImageUrl: seo?.ogImageUrl || '',
    canonicalUrl: seo?.canonicalUrl || '',
    noIndex: Boolean(seo?.noIndex),
    aiGenerated: Boolean(seo?.aiGenerated),
  };
}

export default function AdminSeoPage() {
  const [tab, setTab] = useState<'pages' | 'categories' | 'crops'>('pages');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<SeoEditorTarget | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: pagesRes, isLoading: loadingPages } = useGetAdminPageSeoQuery();
  const { data: catRaw, isLoading: loadingCats } = useGetCropCategoriesQuery({ includeInactive: true });
  const { data: cropsRaw, isLoading: loadingCrops } = useGetCropsQuery({ includeInactive: true });

  const [upsertPageSeo, { isLoading: savingPage }] = useUpsertAdminPageSeoMutation();
  const [updateCategory, { isLoading: savingCat }] = useUpdateCategoryMutation();
  const [updateCrop, { isLoading: savingCrop }] = useUpdateCropMutation();
  const [generateSeo] = useGenerateAdminSeoMutation();

  const pages: any[] = pagesRes?.data || [];
  const categories: any[] = Array.isArray(catRaw) ? catRaw : (catRaw as any)?.data || [];
  const crops: any[] = Array.isArray(cropsRaw) ? cropsRaw : (cropsRaw as any)?.data || [];

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 5000);
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (tab === 'pages') {
      return pages.filter((p) => !q || p.labelBn?.toLowerCase().includes(q) || p.routePath?.toLowerCase().includes(q));
    }
    if (tab === 'categories') {
      return categories.filter((c) => !q || c.nameBn?.toLowerCase().includes(q) || c.slug?.toLowerCase().includes(q));
    }
    return crops.filter((c) => !q || c.nameBn?.toLowerCase().includes(q) || c.nameEn?.toLowerCase().includes(q) || c.slug?.toLowerCase().includes(q));
  }, [tab, pages, categories, crops, search]);

  const paged = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSave = async (target: SeoEditorTarget, seo: SeoFormFields) => {
    const keywordsArr = seo.keywords.split(',').map((k) => k.trim()).filter(Boolean);
    const seoObj = { ...seo, keywords: keywordsArr };
    try {
      if (target.entityType === 'page') {
        await upsertPageSeo({ routePath: target.idOrSlug, ...seoObj }).unwrap();
      } else if (target.entityType === 'category') {
        await updateCategory({ slug: target.idOrSlug, body: { seo: seoObj } }).unwrap();
      } else {
        await updateCrop({ slug: target.idOrSlug, body: { seo: seoObj } }).unwrap();
      }
      setEditing(null);
      notify(`'${target.titleBn}'-এর SEO সফলভাবে সংরক্ষণ হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'SEO সংরক্ষণ করা যায়নি।');
    }
  };

  const handleQuickAi = async (item: any) => {
    const id = tab === 'pages' ? item.routePath : item.slug;
    setBusyId(id);
    try {
      const entityType = tab === 'pages' ? 'page' : tab === 'categories' ? 'category' : 'crop';
      const titleBn = tab === 'pages' ? item.labelBn : item.nameBn;
      const gen = await generateSeo({
        entityType,
        slugOrPath: id,
        nameBn: titleBn,
        nameEn: item.nameEn,
        descriptionBn: item.descriptionBn,
      }).unwrap();
      if (entityType === 'page') {
        await upsertPageSeo({ routePath: id, ...gen.data }).unwrap();
      } else if (entityType === 'category') {
        await updateCategory({ slug: id, body: { seo: gen.data } }).unwrap();
      } else {
        await updateCrop({ slug: id, body: { seo: gen.data } }).unwrap();
      }
      notify(`✨ '${titleBn}'-এর জন্য AI SEO তৈরি ও সেভ হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'AI SEO তৈরি করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const isLoading = tab === 'pages' ? loadingPages : tab === 'categories' ? loadingCats : loadingCrops;

  return (
    <div className="space-y-4">
      {feedback && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900">
          {feedback}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-black text-slate-900">
              <Globe className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              ডাইনামিক SEO ও মেটাডাটা ম্যানেজার
              <Badge variant="success" className="tabular-nums">{formatBnNumber(rows.length)}</Badge>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              পেজ, ক্যাটাগরি (?category=...) এবং প্রতিটি ফসলের আলাদা SEO, JSON-LD Schema ও Sitemap নিয়ন্ত্রণ করুন
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="পেজ, ক্যাটাগরি বা ফসল খুঁজুন..."
              className="pl-9 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-5">
          {[
            { id: 'pages', label: `পেজ SEO (${formatBnNumber(pages.length)})` },
            { id: 'categories', label: `ক্যাটাগরি SEO (${formatBnNumber(categories.length)})` },
            { id: 'crops', label: `ফসল SEO (${formatBnNumber(crops.length)})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { setTab(t.id as any); setPage(1); }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                tab === t.id ? 'bg-emerald-700 text-white shadow-2xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {isLoading ? (
            <p className="p-6 text-center text-xs text-slate-500">লোড হচ্ছে...</p>
          ) : paged.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">কোনো তথ্য পাওয়া যায়নি।</p>
          ) : (
            paged.map((item: any) => {
              const id = tab === 'pages' ? item.routePath : item.slug;
              const titleBn = tab === 'pages' ? item.labelBn : item.nameBn;
              const seoObj = tab === 'pages' ? item : item.seo || {};
              const hasSeo = Boolean(seoObj?.metaTitle);
              const routePreview = tab === 'pages' ? item.routePath : tab === 'categories' ? `/crops?category=${item.slug}` : `/crops/${item.slug}`;

              return (
                <div key={id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{titleBn}</p>
                      <code className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">{routePreview}</code>
                      <Badge variant={hasSeo ? 'success' : 'warning'}>
                        {hasSeo ? (seoObj.aiGenerated ? 'AI SEO' : 'Custom SEO') : 'Auto Fallback'}
                      </Badge>
                      {seoObj?.noIndex && <Badge variant="destructive">noindex</Badge>}
                    </div>
                    <p className="truncate text-xs font-medium text-slate-700">
                      {seoObj?.metaTitle || 'Meta Title এখনো কাস্টমাইজ করা হয়নি'}
                    </p>
                    <p className="line-clamp-1 text-[11px] text-slate-500">
                      {seoObj?.metaDescription || 'ফাঁকা থাকলে AI ও স্মার্ট বাংলা টেমপ্লেট স্বয়ংক্রিয়ভাবে ব্যবহৃত হবে।'}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleQuickAi(item)} disabled={busyId === id}>
                      {busyId === id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-amber-600" />}
                      AI অটো
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        setEditing({
                          entityType: tab === 'pages' ? 'page' : tab === 'categories' ? 'category' : 'crop',
                          idOrSlug: id,
                          titleBn,
                          nameEn: item.nameEn,
                          descriptionBn: item.descriptionBn,
                          seo: hasSeo ? toSeoForm(seoObj) : EMPTY_SEO_FIELDS,
                        })
                      }
                      aria-label={`${titleBn} SEO এডিট করুন`}
                      title="SEO এডিট করুন"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
          <Pagination page={page} pageSize={PAGE_SIZE} total={rows.length} onPageChange={setPage} />
        </div>
      </section>

      <AdminSeoEditorModal
        target={editing}
        onClose={() => setEditing(null)}
        saving={savingPage || savingCat || savingCrop}
        onSave={handleSave}
      />
    </div>
  );
}
