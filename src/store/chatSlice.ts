// src/store/chatSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../api/mockApi';
import type { ChatMessage } from '../types/models';

// Явно описываем состояние
type ChatState = {
  items: ChatMessage[];
  loading: boolean;
  error?: string | null;
};

// Указываем типы: первый generic — возвращаемый payload, второй — аргумент (text: string)
export const loadChat = createAsyncThunk<ChatMessage[], void>('chat/load', async () => {
  const res = await api.getChatMessages();
  return res;
});

export const sendChatMessage = createAsyncThunk<ChatMessage, string>(
  'chat/send',
  async (text: string) => {
    const res = await api.postChatMessage(text);
    return res;
  }
);

const initialState: ChatState = { items: [], loading: false, error: null };

const slice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    pushMessage(state, action: PayloadAction<ChatMessage>) {
      state.items.push(action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadChat.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loadChat.fulfilled, (state, action: PayloadAction<ChatMessage[]>) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadChat.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Load failed';
      })

      .addCase(sendChatMessage.pending, (state) => { state.loading = true; })
      .addCase(sendChatMessage.fulfilled, (state, action: PayloadAction<ChatMessage>) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Send failed';
      });
  }
});

export const { pushMessage } = slice.actions;
export default slice.reducer;
