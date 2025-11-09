// src/api/transactionsApi.ts
import { apiRequest, getBankToken, getAccountConsent } from './accountApi';
import { bankCache } from './bankCache';
import type { Transaction } from '../types/models';

const BANKS = ['abank', 'sbank', 'vbank'] as const;

const API_CONFIG = {
  clientId: 'team050',
  clientSecret: 'hNv1NlYR4kh0RHUIhnUqNBC5sO9WR0TF',
  requestingBank: 'team050',
  requestingBankName: 'Team 050 App',
};

// Кэш для аналитики
interface AnalyticsCacheEntry {
  category: string;
  amount: number;
  date: string;
  type: 'credit' | 'debit';
}

class AnalyticsCache {
  private cache: AnalyticsCacheEntry[] = [];
  private lastUpdated: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 минут

  setTransactions(transactions: Transaction[]) {
    this.cache = transactions.map(t => ({
      category: t.category || 'other',
      amount: t.amount,
      date: t.date,
      type: t.type
    }));
    this.lastUpdated = Date.now();
    console.log(`📊 [AnalyticsCache] Кэшировано ${this.cache.length} транзакций для аналитики`);
  }

  getCachedData(): AnalyticsCacheEntry[] {
    return this.cache;
  }

  isValid(): boolean {
    return Date.now() - this.lastUpdated < this.CACHE_DURATION;
  }

  clear() {
    this.cache = [];
    this.lastUpdated = 0;
  }
}

export const analyticsCache = new AnalyticsCache();

export const getAccountTransactions = async (
  accountId?: string,
  from?: string,
  to?: string,
  page: number = 1,
  limit: number = 50
): Promise<Transaction[]> => {
  console.log(`📄 [getAccountTransactions] accountId = ${accountId || 'undefined (все счета)'}`);

  // Если даты не указаны, используем последний месяц по умолчанию
  const defaultFromDate = new Date();
  defaultFromDate.setMonth(defaultFromDate.getMonth() - 1);
  const defaultToDate = new Date();

  const fromDate = from || defaultFromDate.toISOString().split('T')[0];
  const toDate = to || defaultToDate.toISOString().split('T')[0];

  console.log(`📅 Период транзакций: с ${fromDate} по ${toDate}`);

  const fetchTransactionsForAccount = async (
    bank: string,
    token: string,
    consent: string,
    accId: string
  ): Promise<Transaction[]> => {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    params.append('from_booking_date_time', fromDate);
    params.append('to_booking_date_time', toDate);

    const url = `/accounts/${accId}/transactions?${params.toString()}`;
    const data = await apiRequest<any>(bank, url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Requesting-Bank': API_CONFIG.requestingBank,
        'X-Consent-Id': consent,
      },
    });

    const transactions = data?.data?.transaction;
    if (!transactions || !Array.isArray(transactions)) return [];

    return transactions.map((t: any) => ({
      id: t.transactionId,
      accountId: t.accountId,
      amount: parseFloat(t.amount?.amount ?? '0'),
      currency: t.amount?.currency ?? 'RUB',
      type: t.creditDebitIndicator?.toLowerCase() === 'debit' ? 'debit' : 'credit',
      merchant: t.merchant?.name,
      category: t.merchant?.category || 'other',
      date: t.bookingDateTime,
      notes: t.transactionInformation,
    }));
  };

  const fetchTransactionsForBank = async (bank: string): Promise<Transaction[]> => {
    try {
      const token = await getBankToken(bank);
      const consent = await getAccountConsent(bank, token);

      if (accountId) {
        return fetchTransactionsForAccount(bank, token, consent, accountId);
      }

      const accountsData = await apiRequest<any>(
        bank,
        `/accounts?client_id=${API_CONFIG.clientId}-1`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'X-Requesting-Bank': API_CONFIG.requestingBank,
            'X-Consent-Id': consent,
          },
        }
      );

      const accounts = accountsData?.data?.account || [];
      if (!accounts.length) return [];

      const allTransactionsNested = await Promise.all(
        accounts.map(async (acc: any) => {
          if (!acc.accountId) return [];
          try {
            return fetchTransactionsForAccount(bank, token, consent, acc.accountId);
          } catch {
            return [];
          }
        })
      );

      return allTransactionsNested.flat();
    } catch (err) {
      console.error(`❌ [${bank}] Ошибка при получении транзакций:`, err);
      return [];
    }
  };

  const allBanksTransactionsNested = await Promise.all(BANKS.map(fetchTransactionsForBank));
  const allTransactions = allBanksTransactionsNested.flat();

  // Сохраняем транзакции в кэш аналитики
  analyticsCache.setTransactions(allTransactions);

  return allTransactions
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 20);
};