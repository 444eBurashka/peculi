import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/mockApi';
import type { Offer } from '../types/models';

export const fetchOffers = createAsyncThunk('offers/fetch', async () => {
  const res = await api.getOffers();
  return res as Offer[];
});

const slice = createSlice({
  name: 'offers',
  initialState: { items: [] as Offer[], loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchOffers.pending, s => { s.loading = true; })
     .addCase(fetchOffers.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
     .addCase(fetchOffers.rejected, s => { s.loading = false; });
  }
});

export default slice.reducer;
