import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/mockApi';
import type { Transaction } from '../types/models';

export const fetchTransactions = createAsyncThunk('transactions/fetch', async (accountId?: string) => {
  const res = await api.getTransactions(accountId);
  return res as Transaction[];
});

const slice = createSlice({
  name: 'transactions',
  initialState: { items: [] as Transaction[], loading: false, error: null as string | null },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchTransactions.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchTransactions.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchTransactions.rejected, (s, a) => { s.loading = false; s.error = a.error.message ?? 'Error'; });
  }
});

export default slice.reducer;
