import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface AuthUser {
  id: string;
  fullName: string;
  phone?: string | null;
  email?: string | null;
  role: string;
  preferredLanguage?: string;
  upazilaId?: string;
  upazilaBn?: string;
  districtBn?: string;
  farmingType?: string;
  avatarUrl?: string | null;
  favoriteCrops?: string[];
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<{ user: AuthUser; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    setToken: (state, action: PayloadAction<string | null>) => {
      state.token = action.payload;
    },
    updateAuthUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
    },
  },
});

export const { setUser, setToken, updateAuthUser, logout } = authSlice.actions;
export default authSlice.reducer;
