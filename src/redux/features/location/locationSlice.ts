import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface SelectedLocationState {
  divisionId: string;
  districtId: string;
  upazilaId: string;
  lat: number;
  lon: number;
  labelBn: string;
}

const initialState: SelectedLocationState = {
  divisionId: "1",
  districtId: "1",
  upazilaId: "1",
  lat: 23.579748,
  lon: 90.998086,
  labelBn: "দেবিদ্বার (Debidwar)",
};

const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setSelectedLocation: (state, action: PayloadAction<Partial<SelectedLocationState>>) => {
      return { ...state, ...action.payload };
    },
    resetLocation: () => initialState,
  },
});

export const { setSelectedLocation, resetLocation } = locationSlice.actions;
export default locationSlice.reducer;
