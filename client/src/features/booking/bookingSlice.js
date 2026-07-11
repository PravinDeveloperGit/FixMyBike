import { createSlice } from "@reduxjs/toolkit";

const bookingSlice = createSlice({
  name: "booking",

  initialState: {
    bookings: [],
    loading: false,
  },

  reducers: {},
});

export default bookingSlice.reducer;