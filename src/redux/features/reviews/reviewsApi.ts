import { baseApi } from "../../api/baseApi";

export const reviewsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReviews: builder.query<{ persistence: string; data: any[] }, { mine?: boolean } | void>({
      query: (args) => (args?.mine ? "/reviews?mine=true" : "/reviews"),
      providesTags: ["Reviews"],
    }),
    createReview: builder.mutation<any, { cropSlug?: string; rating: number; commentBn: string }>({
      query: (body) => ({
        url: "/reviews",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Reviews", "DbStatus"],
    }),
    deleteReview: builder.mutation<any, string>({
      query: (id) => ({
        url: `/reviews/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Reviews", "DbStatus"],
    }),
  }),
});

export const { useGetReviewsQuery, useCreateReviewMutation, useDeleteReviewMutation } = reviewsApi;
