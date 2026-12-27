'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useGenerateAdminSeoMutation } from '@/redux/features/admin/adminApi';

export interface SeoFormFields {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  canonicalUrl: string;
  noIndex: boolean;
  aiGenerated?: boolean;
}

export const EMPTY_SEO_FIELDS: SeoFormFields = {
  metaTitle: '',
  metaDescription: '',
  keywords: '',
  ogTitle: '',
  ogDescription: '',
  ogImageUrl: '',
  canonicalUrl: '',
  noIndex: false,
  aiGenerated: false,
};

interface AdminSeoFieldsSectionProps {
  entityType: 'page' | 'category' | 'crop';
  slugOrPath: string;
  nameBn: string;
  nameEn?: string;
  descriptionBn?: string;
  seo: SeoFormFields;
  onChange: (next: SeoFormFields) => void;
  defaultExpanded?: boolean;
}

export function AdminSeoFieldsSection({
  entityType,
  slugOrPath,
  nameBn,
  nameEn,
  descriptionBn,
  seo,
  onChange,
  defaultExpanded = false,
}: AdminSeoFieldsSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [generateSeo, { isLoading: generating }] = useGenerateAdminSeoMutation();

  const handleAiGenerate = async () => {
    try {
      const res = await generateSeo({
        entityType,
        slugOrPath: slugOrPath || 'item',
        nameBn: nameBn || slugOrPath || 'কৃষি',
        nameEn,
        descriptionBn,
      }).unwrap();
      onChange({
        ...seo,
        metaTitle: res.data.metaTitle || '',
        metaDescription: res.data.metaDescription || '',
        keywords: (res.data.keywords || []).join(', '),
        ogTitle: res.data.ogTitle || '',
        ogDescription: res.data.ogDescription || '',
        aiGenerated: true,
      });
      setExpanded(true);
    } catch {
      // ignore; user can still type manually
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 text-left text-xs font-bold text-slate-800"
        >
          <span>SEO ও সোশ্যাল প্রিভিউ</span>
          <Badge variant={seo.metaTitle ? 'success' : 'secondary'}>
            {seo.metaTitle ? (seo.aiGenerated ? 'AI SEO Ready' : 'Custom SEO') : 'Auto on Save'}
          </Badge>
          {expanded ? <ChevronUp className="h-3.5 w-3.5 text-slate-500" /> : <ChevronDown className="h-3.5 w-3.5 text-slate-500" />}
        </button>
        <Button type="button" variant="outline" size="sm" onClick={handleAiGenerate} disabled={generating}>
          {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-amber-600" />}
          {generating ? 'AI তৈরি করছে...' : 'AI দিয়ে SEO তৈরি করুন'}
        </Button>
      </div>

      {expanded && (
        <div className="space-y-3 pt-1">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Meta Title <span className="font-normal text-slate-400">({seo.metaTitle.length}/70)</span>
            </label>
            <Input
              placeholder="গুগল সার্চে দেখানো শিরোনাম (ফাঁকা রাখলে AI তৈরি করবে)"
              value={seo.metaTitle}
              onChange={(e) => onChange({ ...seo, metaTitle: e.target.value, aiGenerated: false })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Meta Description <span className="font-normal text-slate-400">({seo.metaDescription.length}/160)</span>
            </label>
            <Textarea
              rows={2}
              placeholder="সার্চ রেজাল্টে দেখানো সংক্ষিপ্ত বিবরণ..."
              value={seo.metaDescription}
              onChange={(e) => onChange({ ...seo, metaDescription: e.target.value, aiGenerated: false })}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Keywords (কমা দিয়ে)</label>
              <Input
                placeholder="ধান, দানা শস্য, চাষাবাদ"
                value={seo.keywords}
                onChange={(e) => onChange({ ...seo, keywords: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Custom Canonical URL (ঐচ্ছিক)</label>
              <Input
                placeholder="/crops?category=cereal"
                value={seo.canonicalUrl}
                onChange={(e) => onChange({ ...seo, canonicalUrl: e.target.value })}
              />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2">
            <div>
              <p className="text-xs font-semibold text-slate-800">গুগল ইনডেক্সিং বন্ধ করুন (noindex)</p>
              <p className="text-[11px] text-slate-500">চালু করলে সার্চ ইঞ্জিন ও Sitemap থেকে বাদ যাবে</p>
            </div>
            <Switch
              checked={seo.noIndex}
              onCheckedChange={(checked) => onChange({ ...seo, noIndex: checked })}
              aria-label="noindex টগল"
            />
          </div>
        </div>
      )}
    </div>
  );
}
