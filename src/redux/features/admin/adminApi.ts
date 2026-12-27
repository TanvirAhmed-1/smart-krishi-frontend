import { baseApi } from "../../api/baseApi";

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminOverview: builder.query<any, void>({
      query: () => "/admin/overview",
      providesTags: ["Admin", "DbStatus"],
    }),
    // Categories CRUD
    createCategory: builder.mutation<any, any>({
      query: (body) => ({ url: "/admin/categories", method: "POST", body }),
      invalidatesTags: ["Crops", "Admin", "DbStatus"],
    }),
    updateCategory: builder.mutation<any, { slug: string; body: any }>({
      query: ({ slug, body }) => ({ url: `/admin/categories/${slug}`, method: "PATCH", body }),
      invalidatesTags: ["Crops", "Admin"],
    }),
    deleteCategory: builder.mutation<any, string>({
      query: (slug) => ({ url: `/admin/categories/${slug}`, method: "DELETE" }),
      invalidatesTags: ["Crops", "Admin", "DbStatus"],
    }),
    // Crops CRUD
    createCrop: builder.mutation<any, any>({
      query: (body) => ({ url: "/admin/crops", method: "POST", body }),
      invalidatesTags: ["Crops", "Recommendations", "Admin", "DbStatus"],
    }),
    updateCrop: builder.mutation<any, { slug: string; body: any }>({
      query: ({ slug, body }) => ({ url: `/admin/crops/${slug}`, method: "PATCH", body }),
      invalidatesTags: ["Crops", "Recommendations", "Admin"],
    }),
    deleteCrop: builder.mutation<any, string>({
      query: (slug) => ({ url: `/admin/crops/${slug}`, method: "DELETE" }),
      invalidatesTags: ["Crops", "Varieties", "Recommendations", "Admin", "DbStatus"],
    }),
    // Varieties CRUD
    createVariety: builder.mutation<any, any>({
      query: (body) => ({ url: "/admin/varieties", method: "POST", body }),
      invalidatesTags: ["Varieties", "Crops", "Admin", "DbStatus"],
    }),
    updateVariety: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/admin/varieties/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Varieties", "Crops", "Admin"],
    }),
    deleteVariety: builder.mutation<any, string>({
      query: (id) => ({ url: `/admin/varieties/${id}`, method: "DELETE" }),
      invalidatesTags: ["Varieties", "Crops", "Admin", "DbStatus"],
    }),
    // Users
    getAdminUsers: builder.query<{ data: any[] }, void>({
      query: () => "/admin/users",
      providesTags: ["Admin"],
    }),
    updateUserRole: builder.mutation<any, { id: string; role: string }>({
      query: ({ id, role }) => ({ url: `/admin/users/${id}/role`, method: "PATCH", body: { role } }),
      invalidatesTags: ["Admin"],
    }),
    getContentReviews: builder.query<{ data: any[] }, void>({
      query: () => "/admin/content-reviews",
      providesTags: ["Admin"],
    }),
    createContentReview: builder.mutation<any, any>({
      query: (body) => ({ url: "/admin/content-reviews", method: "POST", body }),
      invalidatesTags: ["Admin"],
    }),
    updateContentReviewStatus: builder.mutation<any, { id: string; status: string; reviewerNoteBn?: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/content-reviews/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Admin"],
    }),
    importAdminDataset: builder.mutation<any, { sourceName: string; target: "varieties" | "yields"; records: any[] }>({
      query: (body) => ({ url: "/admin/data-import", method: "POST", body }),
      invalidatesTags: ["Admin", "Varieties", "MarketYield", "DbStatus"],
    }),
    getAdminPageSeo: builder.query<{ data: any[] }, void>({
      query: () => "/admin/seo/pages",
      providesTags: ["Admin"],
    }),
    upsertAdminPageSeo: builder.mutation<any, any>({
      query: (body) => ({ url: "/admin/seo/pages", method: "PUT", body }),
      invalidatesTags: ["Admin"],
    }),
    generateAdminSeo: builder.mutation<
      { data: { metaTitle: string; metaDescription: string; keywords: string[]; ogTitle: string; ogDescription: string; aiGenerated: boolean }; provider: string },
      { entityType: "page" | "category" | "crop"; slugOrPath: string; nameBn: string; nameEn?: string; descriptionBn?: string; extraContext?: string }
    >({
      query: (body) => ({ url: "/admin/seo/generate", method: "POST", body }),
    }),
  }),
});

export const {
  useGetAdminOverviewQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useCreateCropMutation,
  useUpdateCropMutation,
  useDeleteCropMutation,
  useCreateVarietyMutation,
  useUpdateVarietyMutation,
  useDeleteVarietyMutation,
  useGetAdminUsersQuery,
  useUpdateUserRoleMutation,
  useGetContentReviewsQuery,
  useCreateContentReviewMutation,
  useUpdateContentReviewStatusMutation,
  useImportAdminDatasetMutation,
  useGetAdminPageSeoQuery,
  useUpsertAdminPageSeoMutation,
  useGenerateAdminSeoMutation,
} = adminApi;
