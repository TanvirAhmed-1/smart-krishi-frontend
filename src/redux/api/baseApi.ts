import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";
import { logout } from "../features/auth/authSlice";

const dynamicBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
    const rawBaseQuery = fetchBaseQuery({
      baseUrl,
      credentials: "include",
      prepareHeaders: (headers, { getState }) => {
        const token = (getState() as RootState).auth?.token;
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
        return headers;
      },
    });

    const result = await rawBaseQuery(args, api, extraOptions);

    if (result?.error && result.error.status === 401) {
      api.dispatch(logout());
    }

    return result;
  } catch (error) {
    console.error("Unexpected RTK Query Error:", error);
    return {
      error: { status: "FETCH_ERROR", error: "Unexpected error occurred" },
    };
  }
};

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: dynamicBaseQuery,
  tagTypes: [
    "Locations",
    "Weather",
    "Soil",
    "Crops",
    "Varieties",
    "Admin",
    "Recommendations",
    "Tasks",
    "MarketYield",
    "Farms",
    "FarmCrops",
    "AiConversations",
    "DataSources",
    "DbStatus",
    "Profile",
    "Reviews",
    "Notifications",
    "Harvests",
  ],
  endpoints: () => ({}),
});
