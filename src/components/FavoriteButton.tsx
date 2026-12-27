'use client';

import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/hook';
import { updateAuthUser } from '@/redux/features/auth/authSlice';
import { useToggleFavoriteCropMutation } from '@/redux/features/users/usersApi';

export function FavoriteButton({ cropSlug }: { cropSlug: string }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [toggleFavorite, { isLoading }] = useToggleFavoriteCropMutation();

  const isFav = Boolean(user?.favoriteCrops?.includes(cropSlug));

  const handleClick = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    try {
      const res = await toggleFavorite(cropSlug).unwrap();
      if (res.user) dispatch(updateAuthUser(res.user));
    } catch {}
  };

  return (
    <button
      type="button"
      disabled={isLoading}
      onClick={handleClick}
      aria-pressed={isFav}
      aria-label={isFav ? 'প্রিয় ফসল থেকে সরান' : 'প্রিয় ফসলে যোগ করুন'}
      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
        isFav
          ? 'border-rose-300 bg-rose-50 text-rose-700'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-rose-50/50'
      }`}
    >
      <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-rose-600 text-rose-600' : ''}`} aria-hidden="true" />
      <span>{isFav ? 'প্রিয় ফসল' : 'প্রিয় করুন'}</span>
    </button>
  );
}
