'use client';

import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { setSelectedLocation } from '@/redux/features/location/locationSlice';
import { useLazyResolveLocationQuery } from '@/redux/features/locations/locationsApi';

/**
 * Hydrates Redux location once from the logged-in user's saved MongoDB profile
 * so farmers never have to re-select their upazila across devices or sessions.
 */
export function LocationProfileSync() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const currentUpazilaId = useAppSelector((state) => state.location.upazilaId);
  const [triggerResolve] = useLazyResolveLocationQuery();
  const syncedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    const userId = user?.id || null;
    const savedUpazilaId = user?.upazilaId;
    if (!userId || !savedUpazilaId) return;
    if (syncedUserIdRef.current === userId) return;
    if (savedUpazilaId === currentUpazilaId) {
      syncedUserIdRef.current = userId;
      return;
    }

    syncedUserIdRef.current = userId;
    void (async () => {
      try {
        const resolved = await triggerResolve({ upazilaId: savedUpazilaId }).unwrap();
        if (resolved?.upazila?.id) {
          dispatch(
            setSelectedLocation({
              divisionId: resolved.division.id,
              districtId: resolved.district.id,
              upazilaId: resolved.upazila.id,
              lat: Number(resolved.upazila.lat),
              lon: Number(resolved.upazila.lon),
              labelBn: `${resolved.upazila.bn_name} (${resolved.upazila.name})`,
            }),
          );
        }
      } catch {
        // leave current persisted browser location intact
      }
    })();
  }, [user?.id, user?.upazilaId, currentUpazilaId, dispatch, triggerResolve]);

  return null;
}
