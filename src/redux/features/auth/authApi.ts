import { baseApi } from "../../api/baseApi";
import type { AuthUser } from "./authSlice";

export interface AuthResponse {
  persistence: string;
  user: AuthUser;
  token: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<
      AuthResponse,
      {
        fullName: string;
        phone?: string;
        email?: string;
        password: string;
        upazilaId?: string;
        farmingType?: string;
      }
    >({
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
      invalidatesTags: ["DbStatus"],
    }),
    login: builder.mutation<AuthResponse, { identifier: string; password: string }>({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
    }),
    getMe: builder.query<{ user: AuthUser }, void>({
      query: () => "/auth/me",
    }),
    changePassword: builder.mutation<
      { updated: boolean; message: string },
      { currentPassword: string; newPassword: string }
    >({
      query: (body) => ({
        url: "/auth/change-password",
        method: "PATCH",
        body,
      }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useGetMeQuery,
  useChangePasswordMutation,
} = authApi;
