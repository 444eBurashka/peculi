import { bankCache } from './bankCache';
import type { Account } from '../types/models';

// Конфигурация проекта
const BANKS = ['abank', 'vbank', 'sbank'] as const;

const API_CONFIG = {
  clientId: 'team050',
  clientSecret: 'hNv1NlYR4kh0RHUIhnUqNBC5sO9WR0TF',
  requestingBank: 'team050',
  requestingBankName: 'Team 050 App',
};

// Универсальный HTTP-запрос
export const apiRequest = async <T = any>(
  bank: string,
  endpoint: string,
  options: Omit<RequestInit, 'body'> & { body?: any } = {}
): Promise<T> => {
  const url = `https://${bank}.open.bankingapi.ru${endpoint}`;
  const { body, headers, ...rest } = options;

  console.log(`🌐 [${bank}] → ${url}`);

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body && typeof body !== 'string' ? JSON.stringify(body) : body,
    ...rest,
  });

  if (!response.ok) {
    const text = await response.text();
    console.error(`❌ [${bank}] API Error ${response.status}:`, text);
    throw new Error(`API Error ${response.status}: ${text}`);
  }

  const data = await response.json();
  console.log(`✅ [${bank}] Response OK for ${endpoint}`);
  return data;
};

// ============================================================================
// 🔐 Получение токена банка
// ============================================================================
export const getBankToken = async (bank: string): Promise<string> => {
  if (bankCache.hasValidToken(bank)) {
    return bankCache.getToken(bank)!;
  }

  console.log(`🔑 [${bank}] Получаем новый bank_token...`);
  const data = await apiRequest<{ access_token: string }>(
    bank,
    `/auth/bank-token?client_id=${API_CONFIG.clientId}&client_secret=${API_CONFIG.clientSecret}`,
    { method: 'POST' }
  );

  bankCache.setToken(bank, data.access_token, 3600); // токен живёт 1 час
  return data.access_token;
};

// ============================================================================
// 🧾 Получение согласия на доступ к аккаунтам
// ============================================================================
export const getAccountConsent = async (bank: string, token: string): Promise<string> => {
  if (bankCache.hasValidConsent(bank, 'accounts')) {
    return bankCache.getConsent(bank, 'accounts')!;
  }

  console.log(`📝 [${bank}] Создаём согласие на доступ к аккаунтам...`);

  const body = {
    client_id: `${API_CONFIG.clientId}-1`,
    permissions: ['ReadAccountsDetail', 'ReadBalances', 'ReadTransactionsDetail'],
    reason: `Агрегация счетов для PeculiApp`,
    requesting_bank: API_CONFIG.requestingBank,
    requesting_bank_name: API_CONFIG.requestingBankName,
  };

  const data = await apiRequest<{ status: string; consent_id?: string }>(
    bank,
    '/account-consents/request',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Requesting-Bank': API_CONFIG.requestingBank,
      },
      body,
    }
  );

  if (data.status === 'approved' && data.consent_id) {
    bankCache.setConsent(bank, 'accounts', data.consent_id);
    console.log(`✅ [${bank}] Согласие одобрено: ${data.consent_id}`);
    return data.consent_id;
  }

  console.error(`⚠️ [${bank}] Не удалось получить согласие:`, data);
  throw new Error(`Failed to get account consent for ${bank}`);
};

// ============================================================================
// 💰 Получение баланса по счёту
// ============================================================================
export const getAccountBalance = async (
  bank: string,
  token: string,
  consent: string,
  accountId: string
): Promise<number> => {
  try {
    const data = await apiRequest<any>(
      bank,
      `/accounts/${accountId}/balances`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Requesting-Bank': API_CONFIG.requestingBank,
          'X-Consent-Id': consent,
        },
      }
    );

    const balances = data?.data?.balance;
    if (Array.isArray(balances) && balances.length > 0) {
      const interim = balances.find((b: any) => b.type === 'InterimAvailable') || balances[0];
      const amount = parseFloat(interim.amount.amount);
      console.log(`💸 [${bank}] Баланс счёта ${accountId}: ${amount}`);
      return amount;
    }
    return 0;
  } catch (err) {
    console.error(`❌ [${bank}] Ошибка получения баланса для ${accountId}:`, err);
    return 0;
  }
};

// ============================================================================
// 📊 Получение всех счетов клиента (со всех банков)
// ============================================================================
export const getAllAccounts = async (): Promise<Account[]> => {
  console.log('🌍 [getAllAccounts] Загружаем данные со всех банков...');

  const allAccountsNested = await Promise.all(
    BANKS.map(async (bank) => {
      try {
        const token = await getBankToken(bank);
        const consent = await getAccountConsent(bank, token);

        const data = await apiRequest<any>(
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

        const apiAccounts = data?.data?.account;
        if (!apiAccounts || !Array.isArray(apiAccounts)) {
          console.warn(`⚠️ [${bank}] Сервер не вернул список счетов`);
          return [];
        }

        console.log(`✅ [${bank}] Получено ${apiAccounts.length} счетов`);

        // Получаем баланс для каждого счёта
        const accountsWithBalances = await Promise.all(
          apiAccounts.map(async (acc: any) => {
            const balance = await getAccountBalance(bank, token, consent, acc.accountId);
            return {
              id: acc.accountId,
              provider: bank,
              providerName: acc.servicer?.bank_name || bank.toUpperCase(),
              currency: acc.currency || 'RUB',
              balance,
              lastUpdated: new Date().toISOString(),
              nickname: acc.nickname || acc.accountType || 'Счёт',
              type: acc.accountType,
              status: acc.status,
            } as Account;
          })
        );

        return accountsWithBalances;
      } catch (err) {
        console.error(`❌ [${bank}] Ошибка при получении счетов:`, err);
        return [];
      }
    })
  );

  const allAccounts = allAccountsNested.flat();
  console.log(`🌍 [getAllAccounts] Всего ${allAccounts.length} счетов из всех банков`);
  return allAccounts;
};
