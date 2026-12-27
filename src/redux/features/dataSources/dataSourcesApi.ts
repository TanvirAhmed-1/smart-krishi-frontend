import { baseApi } from "../../api/baseApi";

export const dataSourcesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDataSources: builder.query<any, void>({
      query: () => "/data-sources",
      providesTags: ["DataSources"],
    }),
    getDbStatus: builder.query<any, void>({
      query: () => "/db/status",
      providesTags: ["DbStatus"],
    }),
  }),
});

export const { useGetDataSourcesQuery, useGetDbStatusQuery } = dataSourcesApi;
