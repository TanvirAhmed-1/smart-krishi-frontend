'use client';

import { useState } from 'react';
import { Globe } from 'lucide-react';
import { AdminSeoFieldsSection, SeoFormFields } from '@/components/AdminSeoFieldsSection';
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

export interface SeoEditorTarget {
  entityType: 'page' | 'category' | 'crop';
  idOrSlug: string;
  titleBn: string;
  nameEn?: string;
  descriptionBn?: string;
  seo: SeoFormFields;
}

interface AdminSeoEditorModalProps {
  target: SeoEditorTarget | null;
  onClose: () => void;
  saving: boolean;
  onSave: (target: SeoEditorTarget, seo: SeoFormFields) => Promise<void>;
}

export function AdminSeoEditorModal({
  target,
  onClose,
  saving,
  onSave,
}: AdminSeoEditorModalProps) {
  const [seo, setSeo] = useState<SeoFormFields>(
    target?.seo || {
      metaTitle: '',
      metaDescription: '',
      keywords: '',
      ogTitle: '',
      ogDescription: '',
      ogImageUrl: '',
      canonicalUrl: '',
      noIndex: false,
    },
  );

  // Sync local state when target changes
  const [lastKey, setLastKey] = useState('');
  const currentKey = target ? `${target.entityType}:${target.idOrSlug}` : '';
  if (target && currentKey !== lastKey) {
    setLastKey(currentKey);
    setSeo(target.seo);
  }

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            SEO সেটিংস — {target?.titleBn}
          </DialogTitle>
          <DialogDescription>
            রুট/স্লাগ: <code>{target?.idOrSlug}</code> • পরিবর্তন করলে লাইভ মেটাডাটা, JSON-LD Schema ও Sitemap আপডেট হবে।
          </DialogDescription>
        </DialogHeader>
        {target && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onSave(target, seo);
            }}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <DialogBody className="space-y-4">
              <AdminSeoFieldsSection
                entityType={target.entityType}
                slugOrPath={target.idOrSlug}
                nameBn={target.titleBn}
                nameEn={target.nameEn}
                descriptionBn={target.descriptionBn}
                seo={seo}
                onChange={setSeo}
                defaultExpanded
              />
            </DialogBody>
            <DialogFooter>
              <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
                বাতিল
              </Button>
              <Button type="submit" disabled={saving} className="w-full sm:w-auto">
                {saving ? 'সেভ হচ্ছে...' : 'SEO সেভ করুন'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
