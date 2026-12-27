'use client';

import { useState } from 'react';
import { ImagePlus, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useUploadImageMutation } from '@/redux/features/uploads/uploadsApi';

export function ImageUploadField({
  label = 'ছবি আপলোড (Cloudinary)',
  folder = 'crops',
  value,
  onChange,
}: {
  label?: string;
  folder?: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploadImage, { isLoading }] = useUploadImageMutation();
  const [errMsg, setErrMsg] = useState('');
  const [providerNote, setProviderNote] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrMsg('');
    setProviderNote('');
    try {
      const res = await uploadImage({ file, folder }).unwrap();
      onChange(res.url);
      setProviderNote(
        res.provider === 'CLOUDINARY'
          ? 'Cloudinary CDN-এ আপলোড সম্পন্ন হয়েছে'
          : 'লোকাল স্টোরেজে আপলোড সম্পন্ন হয়েছে',
      );
    } catch (err: any) {
      setErrMsg(err?.data?.message || 'ছবি আপলোড ব্যর্থ হয়েছে।');
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>

      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3.5 transition-colors hover:border-slate-400">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {value ? (
            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs">
              <img src={value} alt="Preview" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange('')}
                aria-label="ছবি সরান"
                title="ছবি সরান"
                className="absolute right-1 top-1 inline-flex h-6 w-6 min-h-0 items-center justify-center rounded-md bg-slate-900/75 text-white transition hover:bg-red-600"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 shadow-2xs">
              <UploadCloud className="h-6 w-6" aria-hidden="true" />
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800">
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" aria-hidden="true" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                )}
                <span>{isLoading ? 'আপলোড হচ্ছে...' : 'ফাইল বাছাই করুন'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFile}
                  className="sr-only"
                />
              </label>
              <span className="text-[11px] text-slate-400">JPG, PNG বা WEBP</span>
            </div>

            <Input
              type="url"
              placeholder="অথবা সরাসরি ছবির URL পেস্ট করুন (https://...)"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="h-9 bg-white text-xs"
            />
          </div>
        </div>
      </div>

      {providerNote && <p className="text-[11px] font-medium text-emerald-700">{providerNote}</p>}
      {errMsg && <p className="text-[11px] font-medium text-red-600">{errMsg}</p>}
    </div>
  );
}
