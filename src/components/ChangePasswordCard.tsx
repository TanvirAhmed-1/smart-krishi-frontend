'use client';

import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useChangePasswordMutation } from '@/redux/features/auth/authApi';

export function ChangePasswordCard() {
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (newPassword.length < 6) {
      setStatus({ ok: false, msg: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({ ok: false, msg: 'নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি।' });
      return;
    }
    try {
      const res = await changePassword({ currentPassword, newPassword }).unwrap();
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatus({ ok: true, msg: res.message || 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!' });
    } catch (err: any) {
      setStatus({ ok: false, msg: err?.data?.message || 'পাসওয়ার্ড পরিবর্তন করা যায়নি।' });
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-3">
      <div className="flex items-center gap-2 font-extrabold text-emerald-950">
        <KeyRound className="h-5 w-5 text-emerald-700" aria-hidden="true" />
        <h2>পাসওয়ার্ড পরিবর্তন</h2>
      </div>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3 sm:items-end">
        <div>
          <label htmlFor="cur-pass" className="mb-1 block font-semibold text-slate-700">বর্তমান পাসওয়ার্ড</label>
          <Input
            id="cur-pass"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••"
          />
        </div>
        <div>
          <label htmlFor="new-pass" className="mb-1 block font-semibold text-slate-700">নতুন পাসওয়ার্ড (৬+ অক্ষর)</label>
          <Input
            id="new-pass"
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••"
          />
        </div>
        <div>
          <label htmlFor="conf-pass" className="mb-1 block font-semibold text-slate-700">নিশ্চিত করুন</label>
          <Input
            id="conf-pass"
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••"
          />
        </div>
        <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-2">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'পরিবর্তন হচ্ছে...' : 'পাসওয়ার্ড আপডেট করুন'}
          </Button>
          {status && (
            <p role="status" className={`font-semibold ${status.ok ? 'text-emerald-700' : 'text-red-600'}`}>
              {status.msg}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
