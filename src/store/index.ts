import { configureStore } from '@reduxjs/toolkit';
import accountsReducer from './accountsSlice';
import transactionsReducer from './transactionsSlice';
import chatReducer from './chatSlice';
import analyticsReducer from './analyticsSlice';
import offersReducer from './offersSlice';

export const store = configureStore({
  reducer: {
    accounts: accountsReducer,
    transactions: transactionsReducer,
    chat: chatReducer,
    analytics: analyticsReducer,
    offers: offersReducer,
  },
});

// типы для useSelector/useDispatch
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
