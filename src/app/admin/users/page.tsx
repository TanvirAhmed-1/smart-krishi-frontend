'use client';

import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Eye,
  Globe,
  Heart,
  Mail,
  MapPin,
  Phone,
  Search,
  Shield,
  Sprout,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBnNumber } from '@/lib/api';
import {
  useGetAdminUsersQuery,
  useUpdateUserRoleMutation,
} from '@/redux/features/admin/adminApi';

const PAGE_SIZE = 10;

const ROLE_OPTIONS = [
  { value: 'Farmer', label: 'Farmer' },
  { value: 'Agricultural Expert', label: 'Agricultural Expert' },
  { value: 'Data Manager', label: 'Data Manager' },
  { value: 'Admin', label: 'Admin' },
];

function formatBnDateTime(iso?: string) {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dt);
}

function formatLocation(u: any) {
  const parts = [u.upazilaBn, u.districtBn || u.district].filter(Boolean);
  return parts.length ? parts.join(', ') : 'বাংলাদেশ';
}

export default function AdminUsersPage() {
  const { data: usersRaw, isLoading } = useGetAdminUsersQuery();
  const users: any[] = Array.isArray(usersRaw) ? usersRaw : (usersRaw as any)?.data || [];
  const [updateRole] = useUpdateUserRoleMutation();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u: any) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q) ||
        u.districtBn?.toLowerCase().includes(q) ||
        u.upazilaBn?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleRoleChange = async (id: string, fullName: string, role: string) => {
    try {
      await updateRole({ id, role }).unwrap();
      if (selectedUser?._id === id) {
        setSelectedUser((prev: any) => (prev ? { ...prev, role } : prev));
      }
      notify(`${fullName}-এর রোল '${role}' করা হয়েছে।`);
    } catch (err: any) {
      notify(err?.data?.message || 'রোল পরিবর্তন করা যায়নি।');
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
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-black text-slate-900">
              <Users className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              সকল ব্যবহারকারী ও রোল নিয়ন্ত্রণ
              <Badge variant="success" className="tabular-nums">{formatBnNumber(filtered.length)}</Badge>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              সকল রেজিস্টার্ড ইউজার দেখুন, রোল পরিবর্তন করুন এবং আইকনে ক্লিক করে বিস্তারিত তথ্য দেখুন
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="w-full sm:w-44">
              <SearchableSelect
                value={roleFilter}
                onChange={(val) => {
                  setRoleFilter(val);
                  setPage(1);
                }}
                placeholder="সব রোল"
                options={[{ value: '', label: 'সব রোল' }, ...ROLE_OPTIONS]}
              />
            </div>
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="নাম, ইমেইল, ফোন বা এলাকা..."
                className="h-10 pl-9 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="divide-y divide-slate-100 md:hidden">
          {isLoading ? (
            <p className="p-6 text-center text-xs text-slate-500">লোড হচ্ছে...</p>
          ) : paged.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">কোনো ব্যবহারকারী পাওয়া যায়নি।</p>
          ) : (
            paged.map((u: any) => (
              <div key={u._id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {u.avatarUrl ? (
                      <img src={u.avatarUrl} alt={u.fullName} className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-slate-200" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-black text-emerald-700 ring-1 ring-emerald-200/70">
                        {u.fullName?.slice(0, 2) || 'US'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{u.fullName}</p>
                      <p className="truncate text-xs text-slate-500">{u.email || u.phone || '—'} • {formatLocation(u)}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setSelectedUser(u)}
                    aria-label={`${u.fullName} বিস্তারিত দেখুন`}
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 tabular-nums">{formatBnDateTime(u.createdAt)}</span>
                  <div className="w-44">
                    <SearchableSelect
                      value={u.role}
                      onChange={(val) => handleRoleChange(u._id, u.fullName, val)}
                      placeholder="রোল বাছাই"
                      options={ROLE_OPTIONS}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Data Table (md+) */}
        <div tabIndex={0} role="region" aria-label="ব্যবহারকারী তালিকা" className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr className="border-b border-slate-200/80">
                <th className="px-5 py-3">ব্যবহারকারী</th>
                <th className="px-4 py-3">যোগাযোগ</th>
                <th className="px-4 py-3">লোকেশন</th>
                <th className="px-4 py-3">রোল</th>
                <th className="px-4 py-3">রেজিস্ট্রেশন</th>
                <th className="px-5 py-3 text-right">বিস্তারিত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-xs text-slate-500">লোড হচ্ছে...</td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-xs text-slate-500">কোনো ব্যবহারকারী পাওয়া যায়নি।</td></tr>
              ) : (
                paged.map((u: any) => (
                  <tr key={u._id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {u.avatarUrl ? (
                          <img src={u.avatarUrl} alt={u.fullName} className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-slate-200" />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-black text-emerald-700 ring-1 ring-emerald-200/70">
                            {u.fullName?.slice(0, 2) || 'US'}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900">{u.fullName}</p>
                          <p className="text-xs text-slate-500">{u.farmingType || 'কৃষক'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{u.email || '—'}</p>
                      <p className="text-slate-500">{u.phone || '—'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{formatLocation(u)}</td>
                    <td className="px-4 py-3">
                      <div className="w-44">
                        <SearchableSelect
                          value={u.role}
                          onChange={(val) => handleRoleChange(u._id, u.fullName, val)}
                          placeholder="রোল বাছাই"
                          options={ROLE_OPTIONS}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatBnDateTime(u.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setSelectedUser(u)}
                        aria-label={`${u.fullName} বিস্তারিত দেখুন`}
                        title="বিস্তারিত দেখুন"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-3">
          <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
        </div>
      </section>

      {/* User Details Shadcn Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>ব্যবহারকারীর বিস্তারিত তথ্য</DialogTitle>
            <DialogDescription>প্রোফাইল, লোকেশন, পছন্দের ফসল ও অ্যাকাউন্ট তথ্য</DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <>
              <DialogBody className="space-y-4">
                <div className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                  {selectedUser.avatarUrl ? (
                    <img src={selectedUser.avatarUrl} alt={selectedUser.fullName} className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-slate-200" />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-base font-black text-emerald-800">
                      {selectedUser.fullName?.slice(0, 2) || 'US'}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-black text-slate-900">{selectedUser.fullName}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge variant="success">
                        <Shield className="h-3 w-3" aria-hidden="true" />
                        {selectedUser.role}
                      </Badge>
                      {selectedUser.phoneVerified && (
                        <Badge variant="outline">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                          ফোন ভেরিফায়েড
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                  {[
                    { icon: Mail, label: 'ইমেইল', value: selectedUser.email || 'দেওয়া হয়নি' },
                    { icon: Phone, label: 'ফোন নম্বর', value: selectedUser.phone || 'দেওয়া হয়নি' },
                    { icon: MapPin, label: 'লোকেশন (উপজেলা, জেলা)', value: formatLocation(selectedUser) },
                    { icon: Sprout, label: 'চাষের ধরন', value: selectedUser.farmingType || 'মাঝারি/ক্ষুদ্র কৃষক' },
                    { icon: Globe, label: 'পছন্দের ভাষা', value: selectedUser.preferredLanguage === 'en' ? 'English' : 'বাংলা' },
                    { icon: Calendar, label: 'রেজিস্ট্রেশন তারিখ', value: formatBnDateTime(selectedUser.createdAt) },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="rounded-xl border border-slate-200/80 bg-white p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                          <Icon className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {item.label}
                        </p>
                        <p className="mt-1 font-bold text-slate-900 break-words">{item.value}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Heart className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    পছন্দের ফসল ({formatBnNumber(selectedUser.favoriteCrops?.length || 0)})
                  </p>
                  {selectedUser.favoriteCrops?.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selectedUser.favoriteCrops.map((slug: string) => (
                        <Badge key={slug} variant="secondary">{slug}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500">এখনো কোনো ফসল প্রিয় তালিকায় যোগ করা হয়নি।</p>
                  )}
                </div>

                <p className="text-[11px] text-slate-400">
                  User ID: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">{selectedUser._id}</code>
                </p>
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedUser(null)} className="w-full sm:w-auto">বন্ধ করুন</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
