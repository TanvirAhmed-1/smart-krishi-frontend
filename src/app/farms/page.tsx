'use client';

import { useState } from 'react';
import { CheckCircle2, Database, PlusCircle, Receipt, Sprout, Trash2 } from 'lucide-react';
import { LocationSelector } from '@/components/LocationSelector';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatBdt, formatBnNumber, formatLandTypeBn, formatUnitBn } from '@/lib/api';
import { useAppSelector } from '@/redux/hook';
import { useGetCropsQuery } from '@/redux/features/crops/cropsApi';
import {
  useAddFarmCropMutation,
  useAddFarmExpenseMutation,
  useAddFarmHarvestMutation,
  useCreateFarmMutation,
  useDeleteFarmExpenseMutation,
  useDeleteFarmHarvestMutation,
  useDeleteFarmMutation,
  useGetFarmCropsQuery,
  useGetFarmExpensesQuery,
  useGetFarmHarvestsQuery,
  useGetFarmsQuery,
  useGetSavedTasksQuery,
  useUpdateTaskStatusMutation,
} from '@/redux/features/farms/farmsApi';

const EXPENSE_LABELS: Record<string, string> = {
  Seed: 'বীজ',
  Fertilizer: 'সার',
  Pesticide: 'বালাইনাশক',
  Irrigation: 'সেচ',
  Labor: 'শ্রমিক',
  LandPrep: 'জমি চাষ',
  Other: 'অন্যান্য',
};

export default function FarmsPage() {
  const location = useAppSelector((state) => state.location);
  const [farmName, setFarmName] = useState('');
  const [farmerName, setFarmerName] = useState('');
  const [area, setArea] = useState('2');
  const [unit, setUnit] = useState<'bigha' | 'decimal' | 'acre' | 'hectare'>('bigha');
  const [landType, setLandType] = useState<'High' | 'Medium High' | 'Medium Low' | 'Low'>('Medium High');
  const [selectedCropSlug, setSelectedCropSlug] = useState('boro-rice');

  const [expCategory, setExpCategory] = useState('Fertilizer');
  const [expAmount, setExpAmount] = useState('');
  const [expNote, setExpNote] = useState('');
  const [harvKg, setHarvKg] = useState('');
  const [harvPrice, setHarvPrice] = useState('');
  const [harvMarket, setHarvMarket] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const notify = (msg: string, ok = true) => {
    setFeedback({ ok, msg });
    setTimeout(() => setFeedback(null), 5000);
  };

  const { data: farmsRes } = useGetFarmsQuery();
  const { data: activeCropsRes } = useGetFarmCropsQuery();
  const { data: expensesRes } = useGetFarmExpensesQuery();
  const { data: harvestsRes } = useGetFarmHarvestsQuery();
  const { data: tasksRes } = useGetSavedTasksQuery();
  const { data: cropsRes } = useGetCropsQuery();

  const [createFarm, { isLoading: creating }] = useCreateFarmMutation();
  const [deleteFarm] = useDeleteFarmMutation();
  const [addFarmCrop] = useAddFarmCropMutation();
  const [addExpense] = useAddFarmExpenseMutation();
  const [deleteExpense] = useDeleteFarmExpenseMutation();
  const [addHarvest] = useAddFarmHarvestMutation();
  const [deleteHarvest] = useDeleteFarmHarvestMutation();
  const [updateTaskStatus] = useUpdateTaskStatusMutation();

  const farms = farmsRes?.data ?? [];
  const persistence = farmsRes?.persistence ?? '';
  const activeCrops = activeCropsRes?.data ?? [];
  const allExpenses = expensesRes?.data ?? [];
  const allHarvests = harvestsRes?.data ?? [];
  const allTasks = tasksRes?.data ?? [];
  const crops = cropsRes?.data ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmName.trim()) return;
    try {
      await createFarm({
        farmerName: farmerName.trim() || 'কৃষক বন্ধু',
        farmName: farmName.trim(),
        upazilaId: location.upazilaId,
        lat: location.lat,
        lon: location.lon,
        area: Number(area) || 1,
        unit,
        landType,
      }).unwrap();
      setFarmName('');
      notify('নতুন খামার সফলভাবে সংরক্ষণ হয়েছে।');
    } catch (err: any) {
      notify(err?.data?.message || 'খামার তৈরি করা যায়নি।', false);
    }
  };

  const handleAddCrop = async (farmId: string) => {
    try {
      await addFarmCrop({
        farmId,
        body: {
          cropSlug: selectedCropSlug,
          plantingDate: new Date().toISOString().slice(0, 10),
          area: 1,
          unit: 'bigha',
        },
      }).unwrap();
      notify('চাষাধীন ফসল ও কাজের সময়সূচি যোগ হয়েছে।');
    } catch (err: any) {
      notify(err?.data?.message || 'ফসল যোগ করা যায়নি।', false);
    }
  };

  const handleAddExpense = async (farmId: string) => {
    if (!expAmount || Number(expAmount) <= 0) return;
    try {
      await addExpense({
        farmId,
        body: {
          category: expCategory,
          amountBdt: Number(expAmount),
          note: expNote,
        },
      }).unwrap();
      setExpAmount('');
      setExpNote('');
      notify('খরচের হিসাব সংরক্ষণ হয়েছে।');
    } catch (err: any) {
      notify(err?.data?.message || 'খরচ যোগ করা যায়নি।', false);
    }
  };

  const handleAddHarvest = async (farmId: string) => {
    if (!harvKg || !harvPrice) return;
    try {
      await addHarvest({
        farmId,
        body: {
          cropSlug: selectedCropSlug,
          harvestedKg: Number(harvKg),
          actualPriceBdtPerKg: Number(harvPrice),
          marketName: harvMarket.trim() || 'স্থানীয় বাজার',
        },
      }).unwrap();
      setHarvKg('');
      setHarvPrice('');
      setHarvMarket('');
      notify('ফলন ও বিক্রয় হিসাব সংরক্ষণ হয়েছে।');
    } catch (err: any) {
      notify(err?.data?.message || 'ফলন যোগ করা যায়নি।', false);
    }
  };

  const handleDeleteFarm = async (farmId: string) => {
    try {
      await deleteFarm(farmId).unwrap();
      notify('খামারটি মুছে ফেলা হয়েছে।');
    } catch (err: any) {
      notify(err?.data?.message || 'খামার মুছে ফেলতে অনুগ্রহ করে লগইন করুন।', false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-950">
            আমার খামার, সক্রিয় ফসল, খরচ ও দৈনন্দিন কাজের তালিকা
          </h1>
          <p className="text-sm text-slate-600">
            খামার যোগ করুন, ফসল শুরু করলে স্বয়ংক্রিয় সময়সূচি ও খরচ MongoDB Atlas-এ সংরক্ষিত হবে।
          </p>
        </div>
        {persistence && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              persistence === 'MONGODB' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
            }`}
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            স্টোরেজ: {persistence === 'MONGODB' ? 'MongoDB সংযুক্ত' : 'অস্থায়ী মেমরি'}
          </span>
        )}
      </div>

      <LocationSelector />

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-bold ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <form onSubmit={handleCreate} className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 font-extrabold text-emerald-950">
          <PlusCircle className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2>নতুন খামার / জমি যোগ করুন</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="f-name" className="mb-1.5 block text-xs font-semibold text-slate-700">খামারের নাম *</label>
            <Input id="f-name" required placeholder="যেমন: পূর্ব পাড়ার ধানি জমি" value={farmName} onChange={(e) => setFarmName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="f-owner" className="mb-1.5 block text-xs font-semibold text-slate-700">কৃষকের নাম</label>
            <Input id="f-owner" placeholder="আপনার নাম" value={farmerName} onChange={(e) => setFarmerName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="f-area" className="mb-1.5 block text-xs font-semibold text-slate-700">জমির পরিমাণ</label>
            <Input id="f-area" type="number" step="0.1" min="0.1" value={area} onChange={(e) => setArea(e.target.value)} />
          </div>
          <div>
            <label htmlFor="f-unit" className="mb-1.5 block text-xs font-semibold text-slate-700">একক</label>
            <SearchableSelect
              id="f-unit"
              value={unit}
              onChange={(val) => setUnit(val as any)}
              placeholder="একক..."
              searchPlaceholder="বিঘা, শতক..."
              options={[
                { value: 'bigha', label: 'বিঘা' },
                { value: 'decimal', label: 'শতক' },
                { value: 'acre', label: 'একর' },
                { value: 'hectare', label: 'হেক্টর' },
              ]}
            />
          </div>
          <div>
            <label htmlFor="f-landtype" className="mb-1.5 block text-xs font-semibold text-slate-700">জমির ধরন</label>
            <SearchableSelect
              id="f-landtype"
              value={landType}
              onChange={(val) => setLandType(val as any)}
              placeholder="জমির ধরন..."
              searchPlaceholder="উঁচু, নিচু..."
              options={[
                { value: 'High', label: 'উঁচু' },
                { value: 'Medium High', label: 'মাঝারি উঁচু' },
                { value: 'Medium Low', label: 'মাঝারি নিচু' },
                { value: 'Low', label: 'নিচু' },
              ]}
            />
          </div>
        </div>

        <button type="submit" disabled={creating} className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60">
          {creating ? 'সংরক্ষণ হচ্ছে...' : 'খামার সংরক্ষণ করুন'}
        </button>
      </form>

      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-emerald-950">সংরক্ষিত খামারসমূহ ({formatBnNumber(farms.length)})</h2>
        {farms.length === 0 ? (
          <p className="rounded-xl border border-dashed border-emerald-300 bg-white p-6 text-center text-sm text-slate-600">
            এখনো কোনো খামার যোগ করা হয়নি — উপরের ফর্ম থেকে আপনার প্রথম খামার যোগ করুন।
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {farms.map((f) => {
              const farmCrops = activeCrops.filter((c) => c.farmId === f._id);
              const farmExpenses = allExpenses.filter((e) => e.farmId === f._id);
              const farmHarvests = allHarvests.filter((h) => h.farmId === f._id);
              const farmTasks = allTasks.filter((t) => t.farmId === f._id);
              const totalSpent = farmExpenses.reduce((s, e) => s + (e.amountBdt || 0), 0);

              return (
                <article key={f._id} className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-emerald-950">{f.farmName}</h3>
                      <p className="text-xs text-slate-600">{f.farmerName} • {f.upazilaBn}, {f.districtBn} ({f.aezCode})</p>
                      <p className="mt-0.5 text-xs font-semibold text-emerald-800">
                        আয়তন: {formatBnNumber(f.area)} {formatUnitBn(f.unit)} • ধরন: {formatLandTypeBn(f.landType)} • মোট খরচ: {formatBdt(totalSpent)}
                      </p>
                    </div>
                    <button type="button" onClick={() => handleDeleteFarm(f._id)} aria-label={`${f.farmName} মুছুন`} className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Active Crops + Auto Tasks */}
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="min-w-[180px] flex-1">
                        <SearchableSelect
                          ariaLabel="ফসল যোগ করুন"
                          value={selectedCropSlug}
                          onChange={setSelectedCropSlug}
                          placeholder="ফসল বাছাই..."
                          searchPlaceholder="ধান, আলু..."
                          options={crops.map((c) => ({
                            value: c.slug,
                            label: c.nameBn,
                            sublabel: c.nameEn,
                            imageUrl: c.imageUrl,
                          }))}
                        />
                      </div>
                      <button type="button" onClick={() => handleAddCrop(f._id)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800">
                        <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                        চাষাধীন ফসল ও সময়সূচি যোগ
                      </button>
                    </div>

                    {farmCrops.length > 0 && (
                      <ul className="space-y-1 text-xs">
                        {farmCrops.map((fc) => (
                          <li key={fc._id} className="rounded-lg bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-950">
                            {fc.cropNameBn} ({fc.varietyName}) — রোপণ: {fc.plantingDate} [{fc.status}]
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Expenses Tracker */}
                  <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
                    <p className="flex items-center gap-1 font-bold text-slate-800">
                      <Receipt className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      খরচ যোগ করুন (মোট: {formatBdt(totalSpent)})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <div className="w-36">
                        <SearchableSelect
                          value={expCategory}
                          onChange={setExpCategory}
                          placeholder="খরচের খাত..."
                          searchPlaceholder="বীজ, সার..."
                          options={Object.entries(EXPENSE_LABELS).map(([k, v]) => ({
                            value: k,
                            label: v,
                          }))}
                        />
                      </div>
                      <Input type="number" placeholder="টাকা" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} className="w-24" />
                      <Input placeholder="নোট" value={expNote} onChange={(e) => setExpNote(e.target.value)} className="min-w-[120px] flex-1" />
                      <button type="button" onClick={() => handleAddExpense(f._id)} className="rounded-lg bg-amber-700 px-3 py-1 font-bold text-white hover:bg-amber-800">যোগ</button>
                    </div>
                    {farmExpenses.length > 0 && (
                      <ul className="space-y-1">
                        {farmExpenses.slice(0, 5).map((ex) => (
                          <li key={ex._id} className="flex items-center justify-between rounded-lg bg-amber-50/70 px-2.5 py-1">
                            <span>{EXPENSE_LABELS[ex.category] || ex.category}: <strong>{formatBdt(ex.amountBdt)}</strong> {ex.note ? `(${ex.note})` : ''}</span>
                            <button type="button" onClick={() => deleteExpense(ex._id)} className="text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Saved Farming Tasks */}
                  {farmTasks.length > 0 && (
                    <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                      <p className="font-bold text-emerald-950">চাষাবাদ কাজের সময়সূচি ({formatBnNumber(farmTasks.length)}টি):</p>
                      <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                        {farmTasks.map((t) => (
                          <div key={t._id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5">
                            <div>
                              <p className={`font-bold ${t.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                                {t.cropNameBn}: {t.titleBn}
                              </p>
                              <p className="text-[11px] text-slate-500">{t.scheduledDate}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => updateTaskStatus({ id: t._id, status: t.status === 'Completed' ? 'Upcoming' : 'Completed' })}
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold ${
                                t.status === 'Completed' ? 'bg-emerald-700 text-white' : 'border border-emerald-300 text-emerald-900'
                              }`}
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              {t.status === 'Completed' ? 'সম্পন্ন' : 'টিক দিন'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Harvest & Actual vs Estimated Tracker */}
                  <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
                    <p className="font-bold text-emerald-950">ফসল সংগ্রহ ও অনুমান বনাম প্রকৃত লাভ</p>
                    <div className="flex flex-wrap gap-1.5">
                      <input type="number" placeholder="মোট ফলন (কেজি)" value={harvKg} onChange={(e) => setHarvKg(e.target.value)} className="w-28 rounded-lg border px-2 py-1" />
                      <input type="number" placeholder="বিক্রয় দর (৳/কেজি)" value={harvPrice} onChange={(e) => setHarvPrice(e.target.value)} className="w-32 rounded-lg border px-2 py-1" />
                      <input placeholder="বাজারের নাম" value={harvMarket} onChange={(e) => setHarvMarket(e.target.value)} className="flex-1 rounded-lg border px-2 py-1" />
                      <button type="button" onClick={() => handleAddHarvest(f._id)} className="rounded-lg bg-emerald-800 px-3 py-1 font-bold text-white hover:bg-emerald-900">সংরক্ষণ</button>
                    </div>
                    {farmHarvests.length > 0 && (
                      <ul className="space-y-1.5">
                        {farmHarvests.map((h) => (
                          <li key={h._id} className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50/70 px-3 py-2">
                            <div>
                              <p className="font-bold text-emerald-950">
                                {h.cropNameBn}: {formatBnNumber(h.harvestedKg)} কেজি (অনুমিত: {formatBnNumber(h.estimatedKg)} কেজি) • {h.marketName}
                              </p>
                              <p className="text-[11px] text-slate-600">
                                আয়: {formatBdt(h.actualRevenueBdt)} (অনুমিত {formatBdt(h.estimatedRevenueBdt)}) • নিট লাভ: <strong className={h.actualProfitBdt >= 0 ? 'text-emerald-800' : 'text-red-700'}>{formatBdt(h.actualProfitBdt)}</strong>
                              </p>
                            </div>
                            <button type="button" onClick={() => deleteHarvest(h._id)} className="text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
