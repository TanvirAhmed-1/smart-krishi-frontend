'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Bell,
  Bot,
  Bug,
  Calculator,
  ChevronDown,
  CloudSun,
  Database,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Shield,
  Sprout,
  Tractor,
  UserPlus,
  Wheat,
  X,
} from 'lucide-react';
import { baseApi } from '@/redux/api/baseApi';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { logout } from '@/redux/features/auth/authSlice';
import { useGetNotificationsQuery, useMarkNotificationReadMutation } from '@/redux/features/notifications/notificationsApi';

const PRIMARY_NAV = [
  { href: '/', labelBn: 'হোম', icon: Home },
  { href: '/dashboard', labelBn: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { href: '/crops', labelBn: 'ফসল', icon: Wheat },
  { href: '/varieties', labelBn: 'জাত তুলনা', icon: Sprout },
  { href: '/diseases', labelBn: 'রোগবালাই', icon: Bug },
  { href: '/recommendations', labelBn: 'সুপারিশ', icon: Sprout },
  { href: '/weather', labelBn: 'আবহাওয়া', icon: CloudSun },
  { href: '/farms', labelBn: 'খামার', icon: Tractor },
  { href: '/ai-assistant', labelBn: 'AI সহায়ক', icon: Bot },
];

const MORE_NAV = [
  { href: '/market-profit', labelBn: 'বাজার ও লাভ হিসাব', icon: Calculator },
  { href: '/about', labelBn: 'আমাদের সম্পর্কে', icon: Database },
  { href: '/admin', labelBn: 'অ্যাডমিন প্যানেল', icon: Shield },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const location = useAppSelector((state) => state.location);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { data: notifRes } = useGetNotificationsQuery(location.upazilaId);
  const [markRead] = useMarkNotificationReadMutation();
  const notifications = notifRes?.data?.notifications || [];
  const unreadCount = notifRes?.data?.unreadCount || 0;

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    setMobileOpen(false);
    router.push('/');
  };

  const isMoreActive = MORE_NAV.some((item) => pathname.startsWith(item.href));

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-800 to-teal-700 text-white shadow-sm">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="block text-base font-extrabold leading-tight text-emerald-950">
              স্মার্ট কৃষি AI
            </span>
            <span className="block text-[10.5px] font-semibold tracking-wide text-emerald-700">
              Smart Krishi BD
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 xl:hidden">
          <button
            type="button"
            onClick={() => setAlertsOpen((v) => !v)}
            aria-label="কৃষি সতর্কতা ও নোটিফিকেশন"
            className="relative inline-flex items-center justify-center rounded-lg border border-emerald-200 p-2 text-emerald-900"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-extrabold text-white">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="primary-nav-list"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-1.5 text-sm font-semibold text-emerald-900"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            <span>মেনু</span>
          </button>
        </div>

        <nav
          aria-label="Primary"
          className={`${
            mobileOpen ? 'block' : 'hidden'
          } absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-emerald-200 bg-white p-3.5 shadow-xl xl:static xl:flex xl:max-h-none xl:items-center xl:gap-1.5 xl:overflow-visible xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none`}
        >
          <ul id="primary-nav-list" className="flex flex-col gap-1 xl:flex-row xl:items-center xl:gap-0.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`inline-flex w-full items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors xl:w-auto ${
                      isActive
                        ? 'border-b-2 border-emerald-700 bg-emerald-50 text-emerald-900 font-bold'
                        : 'text-slate-700 hover:bg-emerald-50/70 hover:text-emerald-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.labelBn}</span>
                  </Link>
                </li>
              );
            })}

            {/* Desktop "আরও" dropdown for secondary utilities */}
            <li className="relative hidden xl:block">
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isMoreActive
                    ? 'border-b-2 border-emerald-700 bg-emerald-50 text-emerald-900 font-bold'
                    : 'text-slate-700 hover:bg-emerald-50/70 hover:text-emerald-900'
                }`}
              >
                <span>আরও</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {moreOpen && (
                <div className="absolute right-0 top-full z-50 mt-1.5 w-52 rounded-xl border border-emerald-200 bg-white p-1.5 shadow-xl">
                  {MORE_NAV.map((item) => {
                    const Icon = item.icon;
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setMoreOpen(false)}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                          active ? 'bg-emerald-50 text-emerald-900 font-bold' : 'text-slate-700 hover:bg-emerald-50'
                        }`}
                      >
                        <Icon className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        <span>{item.labelBn}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </li>

            {/* Mobile drawer shows secondary items directly */}
            {MORE_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <li key={item.href} className="xl:hidden">
                  <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`inline-flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold ${
                      isActive
                        ? 'border-b-2 border-emerald-700 bg-emerald-50 text-emerald-900 font-bold'
                        : 'text-slate-700 hover:bg-emerald-50/70'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.labelBn}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-2 flex items-center gap-1.5 border-t border-emerald-100 pt-2 xl:mt-0 xl:border-t-0 xl:border-l xl:pl-2 xl:pt-0 shrink-0">
            <div className="relative hidden xl:block">
              <button
                type="button"
                onClick={() => setAlertsOpen((v) => !v)}
                aria-label="কৃষি সতর্কতা ও নোটিফিকেশন"
                className="relative inline-flex items-center justify-center rounded-lg border border-emerald-200 p-1.5 text-emerald-900 hover:bg-emerald-50"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-extrabold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-900 whitespace-nowrap"
                >
                  {user.fullName}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>লগআউট</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 px-2.5 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50 whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>লগইন</span>
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 whitespace-nowrap"
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>রেজিস্টার</span>
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>

      {/* Notification Dropdown Drawer */}
      {alertsOpen && (
        <div className="mx-auto max-w-7xl px-3 relative sm:px-4">
          <div className="fixed inset-x-3 top-16 z-50 rounded-2xl border border-emerald-200 bg-white p-3 shadow-xl sm:absolute sm:inset-x-auto sm:right-4 sm:top-1 sm:w-80">
            <div className="mb-2 flex items-center justify-between border-b border-emerald-100 pb-2">
              <span className="text-xs font-extrabold text-emerald-950">
                নোটিফিকেশন ও আবহাওয়া সতর্কতা ({unreadCount})
              </span>
              <button type="button" onClick={() => setAlertsOpen(false)} className="text-xs text-slate-500">
                বন্ধ
              </button>
            </div>
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500">কোনো নতুন বার্তা নেই।</p>
              ) : (
                notifications.slice(0, 8).map((n: any) => (
                  <div
                    key={n._id}
                    className={`rounded-xl border p-2.5 text-xs ${
                      n.read ? 'border-slate-100 bg-slate-50' : 'border-emerald-200 bg-emerald-50/50'
                    }`}
                  >
                    <p className="font-bold text-emerald-950">{n.titleBn}</p>
                    <p className="mt-0.5 text-slate-600">{n.messageBn}</p>
                    {!n.read && !String(n._id).startsWith('wx-') && !String(n._id).startsWith('task-') && !String(n._id).startsWith('fav-') && (
                      <button
                        type="button"
                        onClick={() => markRead(n._id)}
                        className="mt-1 text-[11px] font-bold text-emerald-700"
                      >
                        পঠিত চিহ্ন
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
