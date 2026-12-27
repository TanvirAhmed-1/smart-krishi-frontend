import { baseApi } from "../../api/baseApi";
import type { AuthUser } from "../auth/authSlice";

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<{ user: AuthUser }, void>({
      query: () => "/users/profile",
      providesTags: ["Profile"],
    }),
    updateProfile: builder.mutation<
      { user: AuthUser },
      { fullName?: string; phone?: string; upazilaId?: string; farmingType?: string; avatarUrl?: string }
    >({
      query: (body) => ({
        url: "/users/profile",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Profile", "Notifications"],
    }),
    getFavorites: builder.query<{ favoriteCrops: string[]; data: any[] }, void>({
      query: () => "/users/favorites",
      providesTags: ["Profile"],
    }),
    toggleFavoriteCrop: builder.mutation<
      { action: string; favoriteCrops: string[]; favoriteCropDetails: any[]; user: AuthUser },
      string
    >({
      query: (cropSlug) => ({
        url: `/users/favorites/${cropSlug}`,
        method: "POST",
      }),
      invalidatesTags: ["Profile", "Notifications"],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetFavoritesQuery,
  useToggleFavoriteCropMutation,
} = usersApi;
