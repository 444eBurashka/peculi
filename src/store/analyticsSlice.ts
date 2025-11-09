import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/mockApi';
import type { AnalyticsSummary } from '../types/models';

export const fetchAnalytics = createAsyncThunk('analytics/fetch', async () => {
  const res = await api.getAnalytics();
  return res as AnalyticsSummary;
});

const slice = createSlice({
  name: 'analytics',
  initialState: { data: null as AnalyticsSummary | null, loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchAnalytics.pending, s => { s.loading = true; })
     .addCase(fetchAnalytics.fulfilled, (s, a) => { s.loading = false; s.data = a.payload; })
     .addCase(fetchAnalytics.rejected, s => { s.loading = false; });
  }
});

export default slice.reducer;
