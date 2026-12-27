import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "@/lib/api";

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<ProvenanceEnvelope<any>, string | void>({
      query: (upazilaId) => (upazilaId ? `/notifications?upazilaId=${upazilaId}` : "/notifications"),
      providesTags: ["Notifications"],
    }),
    markNotificationRead: builder.mutation<any, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: "PATCH" }),
      invalidatesTags: ["Notifications"],
    }),
    getIrrigationRecommendation: builder.query<
      ProvenanceEnvelope<any>,
      { upazilaId?: string; cropSlug?: string; area?: number; unit?: string }
    >({
      query: ({ upazilaId, cropSlug, area, unit }) => {
        const qs = new URLSearchParams();
        if (upazilaId) qs.set("upazilaId", upazilaId);
        if (cropSlug) qs.set("cropSlug", cropSlug);
        if (area) qs.set("area", String(area));
        if (unit) qs.set("unit", unit);
        return `/irrigation/recommendation?${qs.toString()}`;
      },
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useGetIrrigationRecommendationQuery,
} = notificationsApi;
