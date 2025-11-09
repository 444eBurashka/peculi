// src/api/mockApi.ts
import { v4 as uuidv4 } from 'uuid';
import type { Account, Transaction, ChatMessage, AnalyticsSummary, Offer } from '../types/models';
import { getAllAccounts } from './accountApi';
import { getAccountTransactions } from './transactionsApi';
import { makePayment, getPaymentStatus } from './paymentApi';
import { getProducts } from './productApi';
import { getOffers, getActiveOffers } from './offerApi';
import { askMLAlgorithm } from './ml/financialAssistantApi';
import { getRealAnalytics, refreshAnalyticsData } from './analyticsApi';

export const api = {
  getAccounts: async (): Promise<Account[]> => {
    try {
      const accounts = await getAllAccounts();
      console.log(`🔹 [mockApi] Получено ${accounts.length} реальных аккаунтов`);
      return accounts;
    } catch (error) {
      console.error('❌ [mockApi] Ошибка получения аккаунтов из API, используем fallback:', error);
      return [];
    }
  },

  getTransactions: async (accountId?: string, from?: string, to?: string) => {
    console.log(`🔹 [mockApi] Получаем транзакции для счёта ${accountId}...`);
    return await getAccountTransactions(accountId, from, to);
  },

  getChatMessages: async (): Promise<ChatMessage[]> => {
    await new Promise(r => setTimeout(r, 150));
    return [
      { id: uuidv4(), from: 'bot', text: 'Привет! Я помогу с финансами — спроси, например: "Покажи расходы за прошлый месяц".', timestamp: new Date().toISOString() },
    ];
  },

  postChatMessage: async (text: string): Promise<ChatMessage> => {
    const userMsg: ChatMessage = { id: uuidv4(), from: 'user', text, timestamp: new Date().toISOString() };

    let botReplyText: string;
    try {
      botReplyText = await askMLAlgorithm(text);
    } catch (error) {
      console.error('❌ Ошибка AI сервиса, fallback используется', error);
      botReplyText = 'Извините, сейчас AI недоступен. Могу ответить локально.';
    }

    const botMsg: ChatMessage = { id: uuidv4(), from: 'bot', text: botReplyText, timestamp: new Date().toISOString() };
    return botMsg;
  },

  getAnalytics: async (): Promise<AnalyticsSummary> => {
    try {
      console.log('📊 [mockApi] Получение реальной аналитики из банковских данных');
      return await getRealAnalytics();
    } catch (error) {
      console.error('❌ [mockApi] Ошибка получения аналитики, используем fallback:', error);
      // Fallback данные
      return {
        periodStart: new Date(Date.now() - 30*24*3600e3).toISOString(),
        periodEnd: new Date().toISOString(),
        totalIncome: 50000,
        totalExpense: 13450.5,
        categories: [
          { category: 'Еда', amount: 2500, percent: 18.6 },
          { category: 'Продукты', amount: 4000, percent: 29.7 },
          { category: 'Подписки', amount: 1200, percent: 8.9 },
        ],
      };
    }
  },

  refreshAnalytics: async (): Promise<AnalyticsSummary> => {
    return await refreshAnalyticsData();
  },

  makePayment,
  getPaymentStatus,
  getProducts,
  getOffers,
  getActiveOffers,
};