'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  FileUp,
  Globe,
  Layers,
  LayoutDashboard,
  Menu,
  Shield,
  Sprout,
  TrendingUp,
  Users,
  Wheat,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { useGetAdminOverviewQuery } from '@/redux/features/admin/adminApi';
import { useLoginMutation } from '@/redux/features/auth/authApi';
import { setUser } from '@/redux/features/auth/authSlice';

const ADMIN_LINKS = [
  { href: '/admin', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { href: '/admin/categories', label: 'ক্যাটাগরি', icon: Layers },
  { href: '/admin/crops', label: 'ফসল ব্যবস্থাপনা', icon: Wheat },
  { href: '/admin/varieties', label: 'জাত ও রোগ প্রতিরোধ', icon: Sprout },
  { href: '/admin/market-prices', label: 'বাজারদর ও খরচ', icon: TrendingUp },
  { href: '/admin/seo', label: 'SEO ও মেটাডাটা', icon: Globe },
  { href: '/admin/data-sources', label: 'ডাটা সোর্স ও DB', icon: Database },
  { href: '/admin/users', label: 'ব্যবহারকারী ও রোল', icon: Users },
  { href: '/admin/reviews', label: 'কন্টেন্ট রিভিউ', icon: CheckCircle2 },
  { href: '/admin/import', label: 'ডেটাসেট ইমপোর্ট', icon: FileUp },
];

export default function AdminShellClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user && ['Admin', 'Super Admin'].includes(user.role);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [login, { isLoading: loggingIn }] = useLoginMutation();
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [authError, setAuthError] = useState('');

  const { data: overview } = useGetAdminOverviewQuery(undefined, { skip: !isAdmin });

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await login({ identifier: adminEmail, password: adminPass }).unwrap();
      if (!['Admin', 'Super Admin'].includes(res.user.role)) {
        setAuthError('এই অ্যাকাউন্টটি Admin নয়। অনুগ্রহ করে Admin অ্যাকাউন্ট ব্যবহার করুন।');
        return;
      }
      dispatch(setUser({ user: res.user, token: res.token }));
    } catch (err: any) {
      setAuthError(err?.data?.message || 'অ্যাডমিন লগইন ব্যর্থ হয়েছে।');
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-3 py-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900">অ্যাডমিন কন্ট্রোল প্যানেল</h1>
              <p className="text-xs text-slate-500">Admin অ্যাকাউন্ট দিয়ে সাইন ইন করুন</p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">ইমেইল বা ফোন</label>
              <Input
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@smartkrishi.bd"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">পাসওয়ার্ড</label>
              <Input
                required
                type="password"
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {authError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {authError}
              </p>
            )}
            <Button type="submit" disabled={loggingIn} className="w-full">
              {loggingIn ? 'লগইন হচ্ছে...' : 'অ্যাডমিন লগইন'}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  const col = overview?.status?.collections || {};
  const counts: Record<string, number | undefined> = {
    '/admin/categories': col.cropCategories,
    '/admin/crops': col.crops,
    '/admin/varieties': col.cropVarieties,
    '/admin/users': col.users,
    '/admin/reviews': col.contentReviews,
  };

  const isActiveLink = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname?.startsWith(href);
  };

  const activeItem = ADMIN_LINKS.find((item) => isActiveLink(item.href)) || ADMIN_LINKS[0];

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1">
      {ADMIN_LINKS.map((item) => {
        const Icon = item.icon;
        const active = isActiveLink(item.href);
        const cnt = counts[item.href];
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex h-10 items-center justify-between gap-2 rounded-lg px-3 text-[13px] font-semibold transition-colors ${
              active
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? 'text-emerald-100' : 'text-slate-400 group-hover:text-slate-600'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </span>
            {typeof cnt === 'number' && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {cnt}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex flex-col gap-4 pb-10 lg:flex-row lg:items-start lg:gap-6">
      {/* Mobile Compact Sticky Sub-Navigation Bar */}
      <div className="space-y-2.5 lg:hidden">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-2xs">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <activeItem.icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="truncate text-sm font-extrabold text-slate-900">{activeItem.label}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="h-4 w-4" aria-hidden="true" />
            সব মেনু
          </Button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ADMIN_LINKS.map((item) => {
            const active = isActiveLink(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                  active
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>অ্যাডমিন মেনু</DialogTitle>
          </DialogHeader>
          <DialogBody className="py-3">
            {renderNavLinks(() => setMobileMenuOpen(false))}
          </DialogBody>
        </DialogContent>
      </Dialog>

      {/* Desktop Left Shadcn SaaS Sidebar */}
      <aside
        aria-label="অ্যাডমিন সাইডবার মেনু"
        className="hidden w-64 shrink-0 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs lg:sticky lg:top-20 lg:block"
      >
        <p className="px-2.5 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Admin Console
        </p>
        {renderNavLinks()}
      </aside>

      {/* Right Main Workspace */}
      <div className="min-w-0 flex-1 space-y-5">{children}</div>
    </div>
  );
}
