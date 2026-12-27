'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Eye, EyeOff, LogIn, Sprout } from 'lucide-react';
import { baseApi } from '@/redux/api/baseApi';
import { useAppDispatch } from '@/redux/hook';
import { useLoginMutation } from '@/redux/features/auth/authApi';
import { setUser } from '@/redux/features/auth/authSlice';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await login({ identifier, password }).unwrap();
      dispatch(baseApi.util.resetApiState());
      dispatch(setUser({ user: res.user, token: res.token }));
      router.push('/dashboard');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'লগইন ব্যর্থ হয়েছে — মোবাইল/ইমেইল ও পাসওয়ার্ড যাচাই করুন।');
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
        <div className="mb-5 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white">
            <Sprout className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-emerald-950">কৃষক অ্যাকাউন্টে লগইন</h1>
          <p className="mt-1 text-xs text-slate-600">
            আপনার সংরক্ষিত খামার, ফসল ও পরামর্শ দেখতে লগইন করুন
          </p>
        </div>

        {errorMsg && (
          <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-900">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-id" className="mb-1 block text-xs font-semibold text-slate-700">
              মোবাইল নম্বর অথবা ইমেইল *
            </label>
            <input
              id="login-id"
              name="identifier"
              type="text"
              autoComplete="username"
              required
              placeholder="017XXXXXXXX বা email@example.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="login-pass" className="mb-1 block text-xs font-semibold text-slate-700">
              পাসওয়ার্ড *
            </label>
            <div className="relative">
              <input
                id="login-pass"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-11 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {isLoading ? 'লগইন হচ্ছে...' : 'লগইন করুন'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          নতুন ব্যবহারকারী?{' '}
          <Link href="/register" className="font-bold text-emerald-700 underline">
            নতুন কৃষক অ্যাকাউন্ট খুলুন
          </Link>
        </p>
      </div>
    </div>
  );
}
