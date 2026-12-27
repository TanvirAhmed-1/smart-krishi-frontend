'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Bot,
  Calculator,
  CheckCircle2,
  Droplets,
  Heart,
  MessageSquarePlus,
  Sprout,
  Star,
  Thermometer,
  Tractor,
  Trash2,
  UserCheck,
  Wheat,
} from 'lucide-react';
import { LocationSelector } from '@/components/LocationSelector';
import { ChangePasswordCard } from '@/components/ChangePasswordCard';
import { ImageUploadField } from '@/components/ImageUploadField';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { VoiceReadButton } from '@/components/VoiceReadButton';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBdt, formatBnNumber, formatFloodRiskBn, formatSeasonBn, formatSoilTextureBn } from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { updateAuthUser } from '@/redux/features/auth/authSlice';
import { useGetCropsQuery } from '@/redux/features/crops/cropsApi';
import {
  useGetFarmCropsQuery,
  useGetFarmsQuery,
  useGetSavedTasksQuery,
  useStartCultivationMutation,
  useUpdateTaskStatusMutation,
} from '@/redux/features/farms/farmsApi';
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
} from '@/redux/features/notifications/notificationsApi';
import { useGetCropRecommendationsQuery } from '@/redux/features/recommendations/recommendationsApi';
import {
  useCreateReviewMutation,
  useDeleteReviewMutation,
  useGetReviewsQuery,
} from '@/redux/features/reviews/reviewsApi';
import {
  useGetFavoritesQuery,
  useToggleFavoriteCropMutation,
  useUpdateProfileMutation,
} from '@/redux/features/users/usersApi';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const location = useAppSelector((state) => state.location);

  const { data: recData, isFetching, error } = useGetCropRecommendationsQuery({
    upazilaId: location.upazilaId,
    lat: location.lat,
    lon: location.lon,
    area: '1',
    unit: 'bigha',
  });
  const { data: farmsRes } = useGetFarmsQuery();
  const { data: farmCropsRes } = useGetFarmCropsQuery();
  const { data: savedTasksRes } = useGetSavedTasksQuery();
  const { data: notifRes } = useGetNotificationsQuery(user?.upazilaId || location.upazilaId);
  const { data: cropsRes } = useGetCropsQuery();
  const { data: favRes } = useGetFavoritesQuery(undefined, { skip: !user });
  const { data: myReviewsRes } = useGetReviewsQuery({ mine: true }, { skip: !user });

  const [updateProfile, { isLoading: savingProfile }] = useUpdateProfileMutation();
  const [toggleFavorite] = useToggleFavoriteCropMutation();
  const [createReview, { isLoading: submittingReview }] = useCreateReviewMutation();
  const [deleteReview] = useDeleteReviewMutation();
  const [startCultivation, { isLoading: startingCultivation }] = useStartCultivationMutation();
  const [updateTaskStatus] = useUpdateTaskStatusMutation();
  const [markNotifRead] = useMarkNotificationReadMutation();

  // Profile form
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [farmingType, setFarmingType] = useState(user?.farmingType || 'ক্ষুদ্র/মাঝারি কৃষক');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [profileMsg, setProfileMsg] = useState('');

  // Favorite quick-add
  const [favCropToAdd, setFavCropToAdd] = useState('potato');

  // Quick Start Farm / Cultivation state
  const [quickFarmName, setQuickFarmName] = useState('');
  const [quickCropSlug, setQuickCropSlug] = useState('potato');
  const [quickArea, setQuickArea] = useState('1');
  const [quickUnit, setQuickUnit] = useState<'bigha' | 'decimal' | 'acre' | 'hectare'>('bigha');
  const [quickPlantDate, setQuickPlantDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [quickCultMsg, setQuickCultMsg] = useState('');

  // Review form
  const [reviewCropSlug, setReviewCropSlug] = useState('boro-rice');
  const [rating, setRating] = useState(5);
  const [commentBn, setCommentBn] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setPhone(user.phone || '');
      setFarmingType(user.farmingType || 'ক্ষুদ্র/মাঝারি কৃষক');
      setAvatarUrl(user.avatarUrl || '');
    }
  }, [user]);

  const d = recData?.data;
  const top3 = d?.recommendations?.slice(0, 3) ?? [];
  const primaryAdvisory = d?.weatherSnapshot?.advisories?.[0];
  const savedFarms = farmsRes?.data ?? [];
  const activeFarmCrops = farmCropsRes?.data ?? [];
  const savedTasks = savedTasksRes?.data ?? [];
  const upcomingTasks = savedTasks.filter((t: any) => t.status !== 'Completed').slice(0, 6);
  const notifications = notifRes?.data?.notifications ?? [];
  const unreadNotifCount = notifRes?.data?.unreadCount ?? 0;
  const allCrops = cropsRes?.data ?? [];
  const favoriteCrops = favRes?.data ?? [];
  const myReviews = (myReviewsRes?.data ?? []).filter((r: any) => !r.isSample);

  const handleQuickStartFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickCultMsg('');
    try {
      const res = await startCultivation({
        farmName: quickFarmName.trim() || undefined,
        upazilaId: user?.upazilaId || location.upazilaId,
        cropSlug: quickCropSlug,
        plantingDate: quickPlantDate,
        area: Number(quickArea) || 1,
        unit: quickUnit,
      }).unwrap();
      setQuickFarmName('');
      setQuickCultMsg(
        `খামার ও "${res.farmCrop?.cropNameBn || quickCropSlug}" চাষ শুরু হয়েছে! ${res.tasksCreated || 0}টি কাজ ও ${res.notificationsCreated || 0}টি নোটিফিকেশন যুক্ত হয়েছে।`,
      );
    } catch {
      setQuickCultMsg('খামার শুরু করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      const res = await updateProfile({
        fullName,
        phone: phone || undefined,
        farmingType,
        avatarUrl: avatarUrl || undefined,
        upazilaId: location.upazilaId,
      }).unwrap();
      dispatch(updateAuthUser(res.user));
      setProfileMsg('প্রোফাইল সফলভাবে MongoDB-তে আপডেট হয়েছে!');
    } catch {
      setProfileMsg('প্রোফাইল আপডেট করতে সমস্যা হয়েছে।');
    }
  };

  const handleAddFavorite = async () => {
    if (!favCropToAdd) return;
    const res = await toggleFavorite(favCropToAdd).unwrap();
    if (res.user) dispatch(updateAuthUser(res.user));
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBn.trim()) return;
    setReviewMsg('');
    try {
      await createReview({
        cropSlug: reviewCropSlug,
        rating,
        commentBn: commentBn.trim(),
      }).unwrap();
      setCommentBn('');
      setReviewMsg('আপনার রিভিউ MongoDB-তে সংরক্ষিত হয়েছে এবং হোম পেজ স্লাইডারে যুক্ত হয়েছে!');
    } catch {
      setReviewMsg('রিভিউ সংরক্ষণ ব্যর্থ হয়েছে।');
    }
  };

  const voiceSummary = d
    ? `স্বাগতম ${user?.fullName || 'কৃষক বন্ধু'}। আপনার এলাকা ${d.resolvedLocation.upazila.bn_name}, ${d.resolvedLocation.district.bn_name}। মৌসুম ${d.activeSeason}। তাপমাত্রা ${d.weatherSnapshot.currentTempC} ডিগ্রি সেলসিয়াস। সেরা ফসল: ${top3
        .map((c: any) => `${c.nameBn} স্কোর ${c.suitabilityScore}`)
        .join(', ')}।`
    : '';

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {user?.avatarUrl && (
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                className="h-16 w-16 rounded-2xl border-2 border-white/40 object-cover shadow"
              />
            )}
            <div className="space-y-1.5">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              {user ? `স্বাগতম, ${user.fullName} (${user.farmingType || 'কৃষক'})` : 'কৃষক ড্যাশবোর্ড (অতিথি মোড)'}
            </span>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              আমার কৃষি ড্যাশবোর্ড, প্রোফাইল, প্রিয় ফসল ও রিভিউ
            </h1>
            <p className="text-sm text-emerald-50">
              সংরক্ষিত খামার: {formatBnNumber(savedFarms.length)}টি • প্রিয় ফসল: {formatBnNumber(favoriteCrops.length)}টি • বর্তমান মৌসুম: {formatSeasonBn(d?.activeSeason)}
            </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {voiceSummary && <VoiceReadButton text={voiceSummary} />}
            {!user && (
              <Link
                href="/login"
                className="rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-50"
              >
                লগইন / অ্যাকাউন্ট খুলুন
              </Link>
            )}
          </div>
        </div>
      </section>

      <LocationSelector />

      {Boolean(error) && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          ডাটা লোড করতে সমস্যা হয়েছে — ব্যাকএন্ড সার্ভার চালু আছে কিনা যাচাই করুন।
        </div>
      )}

      {isFetching && !d ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-emerald-100/70" />
          ))}
        </div>
      ) : (
        d && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>বর্তমান আবহাওয়া (Open-Meteo)</span>
                  <Thermometer className="h-4 w-4 text-amber-600" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-emerald-950">
                  {formatBnNumber(d.weatherSnapshot.currentTempC)}°C
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  ১০ দিনের বৃষ্টি: {formatBnNumber(d.weatherSnapshot.totalForecast10dRainMm)} মিমি
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>কৃষি পরিবেশ অঞ্চল (AEZ)</span>
                  <Sprout className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                </div>
                <p className="mt-2 text-lg font-extrabold text-emerald-950">
                  {d.resolvedLocation.aez.code} — {d.resolvedLocation.aez.nameBn}
                </p>
                <p className="mt-1 text-xs text-slate-600">বন্যা ঝুঁকি: {formatFloodRiskBn(d.resolvedLocation.aez.floodRisk)}</p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>মাটির প্রোফাইল</span>
                  <Droplets className="h-4 w-4 text-sky-700" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-emerald-950">
                  pH {formatBnNumber(d.soilSnapshot.ph)}
                </p>
                <p className="mt-1 text-xs text-slate-600">{formatSoilTextureBn(d.soilSnapshot.textureClassBn)}</p>
              </div>

              <Link href="/farms" className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm hover:border-emerald-500">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>সংরক্ষিত খামার (MongoDB)</span>
                  <Tractor className="h-4 w-4 text-teal-700" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-emerald-950">
                  {formatBnNumber(savedFarms.length)}টি খামার
                </p>
                <p className="mt-1 text-xs font-semibold text-emerald-700">খামার যোগ বা পরিচালনা করুন →</p>
              </Link>
            </div>

            {primaryAdvisory && (
              <div
                className={`rounded-2xl border p-4 ${
                  primaryAdvisory.severity === 'HIGH'
                    ? 'border-red-300 bg-red-50 text-red-950'
                    : primaryAdvisory.severity === 'MEDIUM'
                      ? 'border-amber-300 bg-amber-50 text-amber-950'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-950'
                }`}
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-bold">{primaryAdvisory.titleBn}</h2>
                    <p className="mt-0.5 text-sm">{primaryAdvisory.reasonBn}</p>
                    <p className="mt-1 text-sm font-semibold">করণীয়: {primaryAdvisory.recommendedActionBn}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Top 3 Recommended Crops (Above Account Cards for Decision-First UX) */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold text-emerald-950">
                  আপনার এলাকার শীর্ষ ৩টি উপযুক্ত ফসল (১ বিঘা হিসাব)
                </h2>
                <Link href="/recommendations" className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:underline">
                  সব ফসল ও বিস্তারিত স্কোর <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {top3.map((crop: any, idx: number) => {
                  const matched = allCrops.find((c: any) => c.slug === crop.slug);
                  return (
                    <Link
                      key={crop.slug}
                      href={`/crops/${crop.slug}`}
                      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm transition hover:border-emerald-500 hover:shadow-md"
                    >
                      <div>
                        {matched?.imageUrl && (
                          <div className="relative h-36 w-full overflow-hidden bg-emerald-100">
                            <img
                              src={matched.imageUrl}
                              alt={crop.nameBn}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-extrabold text-emerald-950 shadow">
                              #{formatBnNumber(idx + 1)} • {crop.suitabilityCategoryBn}
                            </span>
                            <span className="absolute right-3 top-3 rounded-full bg-emerald-800 px-2.5 py-0.5 text-xs font-extrabold text-white shadow">
                              স্কোর {formatBnNumber(crop.suitabilityScore)}/১০০
                            </span>
                          </div>
                        )}
                        <div className="p-4 pb-2">
                          <h3 className="text-lg font-extrabold text-slate-900">
                            {crop.nameBn} <span className="text-xs font-normal text-slate-500">({crop.nameEn})</span>
                          </h3>
                          <dl className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                            <div>
                              <dt className="text-slate-500">সম্ভাব্য উৎপাদন</dt>
                              <dd className="font-bold text-slate-900">{formatBnNumber(crop.economics.expectedProductionTon)} টন</dd>
                            </div>
                            <div>
                              <dt className="text-slate-500">সম্ভাব্য লাভ</dt>
                              <dd className="font-extrabold text-emerald-700">{formatBdt(crop.economics.expectedProfitBdt)}</dd>
                            </div>
                          </dl>
                        </div>
                      </div>
                      <p className="px-4 pb-4 pt-1 text-xs font-bold text-emerald-700">A-Z গাইড, আবহাওয়া ও চাষ শুরু →</p>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* User Profile, Favorite Crops & Review Section */}
            {!user ? (
              <section id="reviews" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
                <div className="space-y-1">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-emerald-950">
                    <UserCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                    কৃষক প্রোফাইল, প্রিয় ফসল ও রিভিউ সংরক্ষণ করুন
                  </h2>
                  <p className="text-xs text-slate-600">
                    লগইন বা বিনামূল্যে রেজিস্টার করলে প্রিয় ফসল সেভ করতে, নিজের প্রোফাইল আপডেট করতে এবং হোম পেজে রিভিউ প্রকাশ করতে পারবেন।
                  </p>
                </div>
                <div className="flex gap-2.5">
                  <Link href="/login" className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800">
                    লগইন করুন
                  </Link>
                  <Link href="/register" className="rounded-xl border border-emerald-300 px-5 py-2.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-50">
                    নতুন অ্যাকাউন্ট খুলুন
                  </Link>
                </div>
              </section>
            ) : (
            <section id="reviews" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* 1. User Profile */}
              <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 font-extrabold text-emerald-950">
                  <UserCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  <h2>আমার কৃষক প্রোফাইল</h2>
                </div>
                {user ? (
                  <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
                    <div>
                      <label htmlFor="prof-name" className="mb-1 block font-semibold">পূর্ণ নাম</label>
                      <input id="prof-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="prof-phone" className="mb-1 block font-semibold">মোবাইল নম্বর</label>
                      <input id="prof-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label htmlFor="prof-type" className="mb-1.5 block font-semibold">চাষাবাদের ধরন</label>
                      <SearchableSelect
                        id="prof-type"
                        value={farmingType}
                        onChange={setFarmingType}
                        placeholder="চাষাবাদের ধরন..."
                        searchPlaceholder="কৃষক, খামারি..."
                        options={[
                          { value: 'ক্ষুদ্র/মাঝারি কৃষক', label: 'ক্ষুদ্র / মাঝারি কৃষক' },
                          { value: 'বাণিজ্যিক খামারি', label: 'বাণিজ্যিক খামারি' },
                          { value: 'কৃষি পরামর্শদাতা', label: 'কৃষি পরামর্শদাতা' },
                          { value: 'ছাদ / শখের বাগান', label: 'ছাদ কৃষি / বাগান' },
                        ]}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      এলাকা: {user.upazilaBn || location.labelBn} ({user.role})
                    </p>
                    <ImageUploadField label="প্রোফাইল ছবি" folder="avatars" value={avatarUrl} onChange={setAvatarUrl} />
                    <button type="submit" disabled={savingProfile} className="w-full rounded-xl bg-emerald-700 py-2 font-bold text-white hover:bg-emerald-800">
                      {savingProfile ? 'সংরক্ষণ হচ্ছে...' : 'প্রোফাইল আপডেট করুন'}
                    </button>
                    {profileMsg && <p className="font-semibold text-emerald-800">{profileMsg}</p>}
                  </form>
                ) : (
                  <div className="space-y-3 text-xs text-slate-600">
                    <p>আপনার ব্যক্তিগত প্রোফাইল, প্রিয় ফসল ও রিভিউ MongoDB-তে সংরক্ষণ করতে লগইন করুন।</p>
                    <div className="flex gap-2">
                      <Link href="/login" className="flex-1 rounded-xl bg-emerald-700 py-2 text-center font-bold text-white">লগইন</Link>
                      <Link href="/register" className="flex-1 rounded-xl border border-emerald-300 py-2 text-center font-bold text-emerald-900">রেজিস্টার</Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Favorite Crops */}
              <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 font-extrabold text-emerald-950">
                  <Heart className="h-5 w-5 text-rose-600" aria-hidden="true" />
                  <h2>আমার প্রিয় ফসল ({formatBnNumber(favoriteCrops.length)}টি)</h2>
                </div>
                {user ? (
                  <>
                    <div className="flex gap-2">
                      <div className="min-w-0 flex-1">
                        <SearchableSelect
                          ariaLabel="প্রিয় ফসল নির্বাচন"
                          value={favCropToAdd}
                          onChange={setFavCropToAdd}
                          placeholder="ফসল বাছাই..."
                          searchPlaceholder="ধান, আলু, Potato..."
                          options={allCrops.map((c) => ({
                            value: c.slug,
                            label: `${c.nameBn} (${c.nameEn})`,
                            imageUrl: c.imageUrl,
                          }))}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddFavorite}
                        className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        যোগ / টগল
                      </button>
                    </div>

                    {favoriteCrops.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                        এখনো কোনো প্রিয় ফসল যোগ করা হয়নি।
                      </p>
                    ) : (
                      <ul className="space-y-2 text-xs">
                        {favoriteCrops.map((c: any) => (
                          <li key={c.slug} className="flex items-center justify-between gap-2 rounded-xl bg-rose-50/70 px-3 py-2">
                            <Link href={`/crops/${c.slug}`} className="min-w-0 flex-1 truncate font-bold text-emerald-950 hover:underline">
                              {c.nameBn} <span className="font-normal text-slate-500">({c.seasons?.join(', ')})</span>
                            </Link>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setQuickCropSlug(c.slug)}
                                className="rounded-md bg-emerald-700 px-2 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
                              >
                                চাষ শুরু
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await toggleFavorite(c.slug).unwrap();
                                  if (res.user) dispatch(updateAuthUser(res.user));
                                }}
                                aria-label={`${c.nameBn} সরান`}
                                className="text-rose-700 hover:text-rose-900"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-slate-600">প্রিয় ফসলের তালিকা তৈরি করতে লগইন করুন।</p>
                )}
              </div>

              {/* 3. Farmer Review Submission */}
              <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 font-extrabold text-emerald-950">
                  <MessageSquarePlus className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  <h2>রিভিউ ও মতামত দিন</h2>
                </div>
                {user ? (
                  <form onSubmit={handleSubmitReview} className="space-y-2.5 text-xs">
                    <div>
                      <label htmlFor="rev-crop" className="mb-1.5 block font-semibold">ফসল নির্বাচন</label>
                      <SearchableSelect
                        id="rev-crop"
                        value={reviewCropSlug}
                        onChange={setReviewCropSlug}
                        placeholder="ফসল নির্বাচন..."
                        searchPlaceholder="ধান, আলু..."
                        options={[
                          { value: 'general', label: 'স্মার্ট কৃষি AI (সামগ্রিক)' },
                          ...allCrops.map((c) => ({
                            value: c.slug,
                            label: c.nameBn,
                            sublabel: c.nameEn,
                            imageUrl: c.imageUrl,
                          })),
                        ]}
                      />
                    </div>
                    <div>
                      <span className="mb-1 block font-semibold">রেটিং ({formatBnNumber(rating)}/৫)</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            aria-label={`${star} স্টার`}
                            className="p-1"
                          >
                            <Star className={`h-5 w-5 ${star <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label htmlFor="rev-comment" className="mb-1 block font-semibold">আপনার অভিজ্ঞতা (হোম পেজ স্লাইডারে দেখাবে) *</label>
                      <textarea
                        id="rev-comment"
                        required
                        rows={2}
                        placeholder="আপনার চাষাবাদ বা এই প্ল্যাটফর্ম ব্যবহারের অভিজ্ঞতা লিখুন..."
                        value={commentBn}
                        onChange={(e) => setCommentBn(e.target.value)}
                        className="w-full rounded-lg border p-2 text-xs"
                      />
                    </div>
                    <button type="submit" disabled={submittingReview} className="w-full rounded-xl bg-emerald-700 py-2 font-bold text-white hover:bg-emerald-800">
                      {submittingReview ? 'পাঠানো হচ্ছে...' : 'রিভিউ প্রকাশ করুন'}
                    </button>
                    {reviewMsg && <p className="font-semibold text-emerald-800">{reviewMsg}</p>}

                    {myReviews.length > 0 && (
                      <div className="border-t pt-2 space-y-1">
                        <p className="font-bold text-slate-700">আপনার দেওয়া রিভিউ ({formatBnNumber(myReviews.length)}):</p>
                        {myReviews.map((r: any) => (
                          <div key={r._id} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                            <span className="truncate pr-2">{r.cropNameBn}: {r.commentBn}</span>
                            <button type="button" onClick={() => deleteReview(r._id)} className="text-red-600" aria-label="রিভিউ মুছুন">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </form>
                ) : (
                  <p className="text-xs text-slate-600">রিভিউ প্রকাশ করতে লগইন করুন — আপনার রিভিউ হোম পেজের অটো-প্লে স্লাইডারে দেখানো হবে।</p>
                )}
              </div>
            </section>
            )}

            {user && (
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Quick Start Farm / Cultivation & Active Crops */}
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 font-extrabold text-emerald-950">
                      <Tractor className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                      আমার খামার ও নতুন চাষ শুরু ({formatBnNumber(activeFarmCrops.length)}টি সক্রিয় ফসল)
                    </h2>
                    <Link href="/farms" className="text-xs font-bold text-emerald-700 hover:underline">
                      সব খামার →
                    </Link>
                  </div>

                  <form onSubmit={handleQuickStartFarm} className="space-y-2.5 rounded-xl bg-emerald-50/60 p-3.5 text-xs">
                    <p className="font-bold text-emerald-950">নতুন খামার ও ফসল চাষ শুরু করুন (অটো কাজ ও নোটিফিকেশন পাবেন):</p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="খামারের নাম (যেমন: বাড়ির পাশের জমি)"
                        value={quickFarmName}
                        onChange={(e) => setQuickFarmName(e.target.value)}
                        className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs"
                      />
                      <SearchableSelect
                        ariaLabel="চাষের ফসল নির্বাচন"
                        value={quickCropSlug}
                        onChange={setQuickCropSlug}
                        placeholder="ফসল বাছাই..."
                        searchPlaceholder="আলু, ধান..."
                        options={[
                          ...favoriteCrops.map((c: any) => ({
                            value: c.slug,
                            label: `❤️ ${c.nameBn} (প্রিয়)`,
                            imageUrl: c.imageUrl,
                          })),
                          ...allCrops
                            .filter((c: any) => !favoriteCrops.some((f: any) => f.slug === c.slug))
                            .map((c: any) => ({
                              value: c.slug,
                              label: `${c.nameBn} (${c.nameEn})`,
                              imageUrl: c.imageUrl,
                            })),
                        ]}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={quickArea}
                        onChange={(e) => setQuickArea(e.target.value)}
                        aria-label="জমির পরিমাণ"
                        className="rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-xs"
                      />
                      <select
                        value={quickUnit}
                        onChange={(e) => setQuickUnit(e.target.value as any)}
                        aria-label="জমির একক"
                        className="rounded-lg border border-emerald-200 bg-white px-2 py-2 text-xs"
                      >
                        <option value="bigha">বিঘা</option>
                        <option value="decimal">শতক</option>
                        <option value="acre">একর</option>
                        <option value="hectare">হেক্টর</option>
                      </select>
                      <input
                        type="date"
                        value={quickPlantDate}
                        onChange={(e) => setQuickPlantDate(e.target.value)}
                        aria-label="রোপণের তারিখ"
                        className="rounded-lg border border-emerald-200 bg-white px-2 py-2 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={startingCultivation}
                      className="w-full rounded-xl bg-emerald-700 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {startingCultivation ? 'খামার ও রিমাইন্ডার তৈরি হচ্ছে...' : 'খামার ও ফসল চাষ শুরু করুন'}
                    </button>
                    {quickCultMsg && <p className="font-bold text-emerald-900">{quickCultMsg}</p>}
                  </form>

                  {upcomingTasks.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-700">আসন্ন খামার কাজসমূহ ({formatBnNumber(upcomingTasks.length)}টি):</p>
                      <ul className="space-y-1.5 text-xs">
                        {upcomingTasks.map((t: any) => (
                          <li key={t._id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                            <div className="min-w-0">
                              <p className="truncate font-bold text-slate-900">{t.cropNameBn}: {t.titleBn}</p>
                              <p className="text-[11px] text-slate-600">তারিখ: {t.scheduledDate}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => updateTaskStatus({ id: t._id, status: 'Completed' })}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-200"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              সম্পন্ন
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Personalized Notifications Feed */}
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 font-extrabold text-emerald-950">
                      <Bell className="h-5 w-5 text-amber-600" aria-hidden="true" />
                      আমার ব্যক্তিগত নোটিফিকেশন ({formatBnNumber(unreadNotifCount)}টি অপঠিত)
                    </h2>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      খামার, প্রিয় ফসল ও আবহাওয়া ভিত্তিক
                    </span>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                      এখনো কোনো ব্যক্তিগত সতর্কতা নেই — প্রিয় ফসল বা খামার যোগ করলে এখানে আপডেট পাবেন।
                    </p>
                  ) : (
                    <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                      {notifications.slice(0, 10).map((n: any) => (
                        <div
                          key={n._id}
                          className={`rounded-xl border p-3 text-xs ${
                            n.read
                              ? 'border-slate-100 bg-slate-50'
                              : n.severity === 'critical' || n.severity === 'warning'
                                ? 'border-amber-300 bg-amber-50/70'
                                : 'border-emerald-200 bg-emerald-50/50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold text-emerald-950">{n.titleBn}</p>
                            {!n.read && !String(n._id).startsWith('wx-') && !String(n._id).startsWith('task-') && !String(n._id).startsWith('fav-') && (
                              <button
                                type="button"
                                onClick={() => markNotifRead(n._id)}
                                className="shrink-0 text-[11px] font-bold text-emerald-700 hover:underline"
                              >
                                পঠিত
                              </button>
                            )}
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-700">{n.messageBn}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {user && <ChangePasswordCard />}

            <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Link href="/crops" className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white p-4 hover:border-emerald-500">
                <Wheat className="h-8 w-8 text-emerald-700" aria-hidden="true" />
                <div>
                  <h3 className="font-bold text-slate-900">সকল ফসল ক্যাটাগরি ও গাইড</h3>
                  <p className="text-xs text-slate-600">{formatBnNumber(9)}টি ক্যাটাগরি ও {formatBnNumber(allCrops.length || 51)}টি ফসলের পূর্ণাঙ্গ ডাটা</p>
                </div>
              </Link>
              <Link href="/market-profit" className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white p-4 hover:border-emerald-500">
                <Calculator className="h-8 w-8 text-amber-700" aria-hidden="true" />
                <div>
                  <h3 className="font-bold text-slate-900">FAOSTAT ফলন ও লাভ ক্যালকুলেটর</h3>
                  <p className="text-xs text-slate-600">ব্রেক-ইভেন মূল্য এবং ৩ দৃশ্যপটে লাভ</p>
                </div>
              </Link>
              <Link href="/ai-assistant" className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white p-4 hover:border-emerald-500">
                <Bot className="h-8 w-8 text-teal-700" aria-hidden="true" />
                <div>
                  <h3 className="font-bold text-slate-900">বাংলা এআই কৃষি সহায়ক</h3>
                  <p className="text-xs text-slate-600">ভয়েস ও টেক্সটে কৃষি প্রশ্ন করুন</p>
                </div>
              </Link>
            </section>

            {recData?.provenance && <ProvenanceBanner provenance={recData.provenance} />}
          </>
        )
      )}
    </div>
  );
}
