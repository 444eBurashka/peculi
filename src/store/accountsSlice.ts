import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/mockApi';
import type { Account } from '../types/models';

export const fetchAccounts = createAsyncThunk('accounts/fetch', async () => {
  const res = await api.getAccounts();
  return res as Account[];
});

const slice = createSlice({
  name: 'accounts',
  initialState: { items: [] as Account[], loading: false, error: null as string | null },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchAccounts.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchAccounts.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchAccounts.rejected, (s, a) => { s.loading = false; s.error = a.error.message ?? 'Error'; });
  }
});

export default slice.reducer;
