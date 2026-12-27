'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { UserPlus } from 'lucide-react';
import { LocationSelector } from '@/components/LocationSelector';
import { baseApi } from '@/redux/api/baseApi';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { useRegisterMutation } from '@/redux/features/auth/authApi';
import { setUser } from '@/redux/features/auth/authSlice';

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const location = useAppSelector((state) => state.location);
  const [registerUser, { isLoading }] = useRegisterMutation();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [farmingType, setFarmingType] = useState('ক্ষুদ্র/মাঝারি কৃষক');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await registerUser({
        fullName,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        password,
        upazilaId: location.upazilaId,
        farmingType,
      }).unwrap();
      dispatch(baseApi.util.resetApiState());
      dispatch(setUser({ user: res.user, token: res.token }));
      router.push('/dashboard');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'রেজিস্ট্রেশন ব্যর্থ হয়েছে — তথ্যগুলো পুনরায় যাচাই করুন।');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 py-4">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-emerald-950">নতুন কৃষক অ্যাকাউন্ট রেজিস্ট্রেশন</h1>
        <p className="mt-1 text-xs text-slate-600">
          আপনার তথ্য MongoDB ডাটাবেসে সুরক্ষিতভাবে সংরক্ষিত হবে
        </p>
      </div>

      <LocationSelector />

      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
        {errorMsg && (
          <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-900">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-slate-700">
                পূর্ণ নাম *
              </label>
              <input
                id="reg-name"
                required
                autoComplete="name"
                placeholder="যেমন: মো: রফিকুল ইসলাম"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="mb-1 block text-xs font-semibold text-slate-700">
                মোবাইল নম্বর (অথবা ইমেইল)
              </label>
              <input
                id="reg-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-slate-700">
                ইমেইল (ঐচ্ছিক)
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="farmer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-type" className="mb-1.5 block text-xs font-semibold text-slate-700">
                চাষাবাদের ধরন
              </label>
              <SearchableSelect
                id="reg-type"
                value={farmingType}
                onChange={setFarmingType}
                placeholder="চাষাবাদের ধরন..."
                searchPlaceholder="কৃষক, খামারি..."
                options={[
                  { value: 'ক্ষুদ্র/মাঝারি কৃষক', label: 'ক্ষুদ্র / মাঝারি কৃষক' },
                  { value: 'বাণিজ্যিক খামারি', label: 'বাণিজ্যিক খামারি' },
                  { value: 'কৃষি পরামর্শদাতা', label: 'কৃষি পরামর্শদাতা / কর্মকর্তা' },
                  { value: 'ছাদ / শখের বাগান', label: 'ছাদ কৃষি / বাগান' },
                ]}
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-pass" className="mb-1 block text-xs font-semibold text-slate-700">
              পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *
            </label>
            <Input
              id="reg-pass"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {isLoading ? 'অ্যাকাউন্ট তৈরি হচ্ছে...' : 'অ্যাকাউন্ট তৈরি করুন'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-600">
          আগেই অ্যাকাউন্ট আছে?{' '}
          <Link href="/login" className="font-bold text-emerald-700 underline">
            লগইন করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
