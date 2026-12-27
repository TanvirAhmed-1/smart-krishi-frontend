'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, LocateFixed, MapPin } from 'lucide-react';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { setUser } from '@/redux/features/auth/authSlice';
import { setSelectedLocation } from '@/redux/features/location/locationSlice';
import {
  useGetDistrictsQuery,
  useGetDivisionsQuery,
  useGetUpazilasQuery,
  useLazyResolveLocationQuery,
} from '@/redux/features/locations/locationsApi';
import { useUpdateProfileMutation } from '@/redux/features/users/usersApi';

export interface SelectedLocationValue {
  upazilaId: string;
  lat?: number;
  lon?: number;
  labelBn?: string;
}

export function LocationSelector({
  value,
  onChange,
}: {
  value?: SelectedLocationValue;
  onChange?: (next: SelectedLocationValue) => void;
}) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const token = useAppSelector((state) => state.auth.token);
  const savedLoc = useAppSelector((state) => state.location);
  const [gpsStatus, setGpsStatus] = useState<string>('');
  const [profileSavedMsg, setProfileSavedMsg] = useState<string>('');

  const { data: divisionsRes } = useGetDivisionsQuery();
  const { data: districtsRes } = useGetDistrictsQuery(savedLoc.divisionId);
  const { data: upazilasRes } = useGetUpazilasQuery(savedLoc.districtId);
  const [triggerResolve] = useLazyResolveLocationQuery();
  const [updateProfile] = useUpdateProfileMutation();

  const divisions = divisionsRes?.data ?? [];
  const districts = districtsRes?.data ?? [];
  const upazilas = upazilasRes?.data ?? [];

  const persistToProfile = async (upazilaId: string) => {
    if (!user) return;
    try {
      const res = await updateProfile({ upazilaId }).unwrap();
      if (res?.user && token) {
        dispatch(setUser({ user: res.user, token }));
      }
      setProfileSavedMsg('আপনার প্রোফাইলে লোকেশন সেভ হয়েছে — পরের বার আর বাছাই করতে হবে না।');
    } catch {
      // keep local Redux selection even if profile sync fails offline
    }
  };

  useEffect(() => {
    if (districts.length && !districts.some((d) => d.id === savedLoc.districtId)) {
      dispatch(setSelectedLocation({ districtId: districts[0].id }));
    }
  }, [districts, savedLoc.districtId, dispatch]);

  useEffect(() => {
    if (upazilas.length && !upazilas.some((u) => u.id === savedLoc.upazilaId)) {
      const first = upazilas[0];
      const payload = {
        upazilaId: first.id,
        lat: Number(first.lat),
        lon: Number(first.lon),
        labelBn: `${first.bn_name} (${first.name})`,
      };
      dispatch(setSelectedLocation(payload));
      onChange?.(payload);
    }
  }, [upazilas, savedLoc.upazilaId, dispatch, onChange]);

  const activeUpazilaId = value?.upazilaId ?? savedLoc.upazilaId;

  const handleGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('আপনার ব্রাউজারে GPS সুবিধা নেই।');
      return;
    }
    setGpsStatus('GPS লোকেশন নেওয়া হচ্ছে...');
    setProfileSavedMsg('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        try {
          const resolved = await triggerResolve({ lat, lon }).unwrap();
          const payload = {
            divisionId: resolved.division.id,
            districtId: resolved.district.id,
            upazilaId: resolved.upazila.id,
            lat,
            lon,
            labelBn: `${resolved.upazila.bn_name}, ${resolved.district.bn_name} (GPS)`,
          };
          dispatch(setSelectedLocation(payload));
          onChange?.(payload);
          setGpsStatus(`GPS শনাক্ত: ${resolved.upazila.bn_name} (${lat}, ${lon})`);
          void persistToProfile(resolved.upazila.id);
        } catch {
          setGpsStatus('GPS থেকে উপজেলা ম্যাপ করা যায়নি।');
        }
      },
      () => setGpsStatus('GPS অনুমতি পাওয়া যায়নি — তালিকা থেকে উপজেলা বাছাই করুন।'),
      { timeout: 8000 },
    );
  };

  const divisionOptions = divisions.map((d) => ({
    value: d.id,
    label: `${d.bn_name} (${d.name})`,
  }));
  const districtOptions = districts.map((d) => ({
    value: d.id,
    label: `${d.bn_name} (${d.name})`,
  }));
  const upazilaOptions = upazilas.map((u) => ({
    value: u.id,
    label: `${u.bn_name} (${u.name})`,
  }));

  return (
    <div className="krishi-card p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-extrabold text-[var(--ink)]">
          <MapPin className="h-5 w-5 text-[var(--brand)] shrink-0" aria-hidden="true" />
          <span className="text-sm sm:text-base">
            জমির অবস্থান নির্বাচন করুন {user ? '(প্রোফাইলে স্বয়ংক্রিয় সেভ হয়)' : '(ব্রাউজারে সেভ থাকে)'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleGps}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[var(--brand-dark)] sm:text-sm"
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
          আমার GPS লোকেশন ব্যবহার করুন
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="loc-division" className="mb-1.5 block text-xs font-semibold text-slate-700">
            বিভাগ (Division)
          </label>
          <SearchableSelect
            id="loc-division"
            options={divisionOptions}
            value={savedLoc.divisionId}
            onChange={(val) => dispatch(setSelectedLocation({ divisionId: val }))}
            placeholder="বিভাগ বাছাই..."
            searchPlaceholder="বিভাগের নাম লিখুন..."
            ariaLabel="বিভাগ নির্বাচন"
          />
        </div>

        <div>
          <label htmlFor="loc-district" className="mb-1.5 block text-xs font-semibold text-slate-700">
            জেলা (District)
          </label>
          <SearchableSelect
            id="loc-district"
            options={districtOptions}
            value={savedLoc.districtId}
            onChange={(val) => dispatch(setSelectedLocation({ districtId: val }))}
            placeholder="জেলা বাছাই..."
            searchPlaceholder="জেলার নাম লিখুন..."
            ariaLabel="জেলা নির্বাচন"
          />
        </div>

        <div>
          <label htmlFor="loc-upazila" className="mb-1.5 block text-xs font-semibold text-slate-700">
            উপজেলা (Upazila)
          </label>
          <SearchableSelect
            id="loc-upazila"
            options={upazilaOptions}
            value={activeUpazilaId}
            onChange={(val) => {
              const found = upazilas.find((u) => u.id === val);
              if (found) {
                const payload = {
                  upazilaId: found.id,
                  lat: Number(found.lat),
                  lon: Number(found.lon),
                  labelBn: `${found.bn_name} (${found.name})`,
                };
                dispatch(setSelectedLocation(payload));
                onChange?.(payload);
                void persistToProfile(found.id);
              }
            }}
            placeholder="উপজেলা বাছাই..."
            searchPlaceholder="উপজেলার নাম লিখুন..."
            ariaLabel="উপজেলা নির্বাচন"
          />
        </div>
      </div>

      {gpsStatus && <p className="mt-2.5 text-xs font-semibold text-[var(--brand-dark)]">{gpsStatus}</p>}
      {profileSavedMsg && (
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[var(--status-profit-bg)] px-2.5 py-1 text-xs font-bold text-[var(--status-profit)]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {profileSavedMsg}
        </p>
      )}
    </div>
  );
}
