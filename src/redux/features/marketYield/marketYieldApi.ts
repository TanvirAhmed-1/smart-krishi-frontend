import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "@/lib/api";

export const marketYieldApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getYields: builder.query<ProvenanceEnvelope<any[]>, string | void>({
      query: (item) => (item ? `/market-yield/yields?item=${encodeURIComponent(item)}` : "/market-yield/yields"),
      providesTags: ["MarketYield"],
    }),
    getMarketPrices: builder.query<ProvenanceEnvelope<any[]>, void>({
      query: () => "/market-yield/market-prices",
      providesTags: ["MarketYield"],
    }),
    getCropPriceInsights: builder.query<ProvenanceEnvelope<any>, string>({
      query: (slug) => `/market-yield/crops/${encodeURIComponent(slug)}/insights`,
      providesTags: ["MarketYield"],
    }),
    submitFarmerPriceReport: builder.mutation<any, { slug: string; body: any }>({
      query: ({ slug, body }) => ({
        url: `/market-yield/crops/${encodeURIComponent(slug)}/report-price`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["MarketYield"],
    }),
    calculateProfit: builder.mutation<ProvenanceEnvelope<any>, any>({
      query: (body) => ({
        url: "/market-yield/profit-calculator",
        method: "POST",
        body,
      }),
    }),
    // --- Admin endpoints ---
    adminListPrices: builder.query<{ data: any[] }, string | void>({
      query: (cropSlug) =>
        cropSlug
          ? `/market-yield/admin/prices?cropSlug=${encodeURIComponent(cropSlug)}`
          : "/market-yield/admin/prices",
      providesTags: ["MarketYield"],
    }),
    adminUpsertPrice: builder.mutation<{ data: any }, any>({
      query: (body) => ({
        url: "/market-yield/admin/prices",
        method: "POST",
        body,
      }),
      invalidatesTags: ["MarketYield"],
    }),
    adminDeletePrice: builder.mutation<any, string>({
      query: (id) => ({
        url: `/market-yield/admin/prices/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["MarketYield"],
    }),
    adminBulkImportPrices: builder.mutation<any, { records: any[] }>({
      query: (body) => ({
        url: "/market-yield/admin/prices/bulk-import",
        method: "POST",
        body,
      }),
      invalidatesTags: ["MarketYield"],
    }),
    adminUpsertCostTemplate: builder.mutation<any, any>({
      query: (body) => ({
        url: "/market-yield/admin/cost-templates",
        method: "POST",
        body,
      }),
      invalidatesTags: ["MarketYield"],
    }),
    adminListPriceReports: builder.query<{ data: any[] }, string | void>({
      query: (status) =>
        status
          ? `/market-yield/admin/reports?status=${encodeURIComponent(status)}`
          : "/market-yield/admin/reports",
      providesTags: ["MarketYield"],
    }),
    adminModeratePriceReport: builder.mutation<
      any,
      { id: string; status: "APPROVED" | "REJECTED"; adminNoteBn?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/market-yield/admin/reports/${encodeURIComponent(id)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["MarketYield"],
    }),
  }),
});

export const {
  useGetYieldsQuery,
  useGetMarketPricesQuery,
  useGetCropPriceInsightsQuery,
  useSubmitFarmerPriceReportMutation,
  useCalculateProfitMutation,
  useAdminListPricesQuery,
  useAdminUpsertPriceMutation,
  useAdminDeletePriceMutation,
  useAdminBulkImportPricesMutation,
  useAdminUpsertCostTemplateMutation,
  useAdminListPriceReportsQuery,
  useAdminModeratePriceReportMutation,
} = marketYieldApi;
