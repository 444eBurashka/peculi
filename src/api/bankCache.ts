// src/api/bankCache.ts
/**
 * Простое локальное кэш-хранилище токенов и согласий для банков.
 * Храним в памяти; при необходимости можно расширить под localStorage / AsyncStorage.
 */

export type ConsentType = 'accounts' | 'payments' | 'products';

interface ConsentEntry {
  id: string;
  expiresAt?: number;
}

interface BankCacheEntry {
  token?: string;
  tokenExpiresAt?: number;
  // сделали Partial — не обязательно хранить все типы согласий сразу
  consents: Partial<Record<ConsentType, ConsentEntry>>;
}

class BankCache {
  private cache: Record<string, BankCacheEntry> = {};

  /** Убедиться, что запись для банка существует */
  private ensureBankEntry(bank: string) {
    if (!this.cache[bank]) {
      this.cache[bank] = {
        consents: {}, // теперь соответствует Partial<Record<...>>
      };
    }
  }

  /** Проверяет, есть ли действующий токен */
  hasValidToken(bank: string): boolean {
    const entry = this.cache[bank];
    if (!entry?.token || !entry.tokenExpiresAt) return false;
    return Date.now() < entry.tokenExpiresAt;
  }

  /** Получить токен банка */
  getToken(bank: string): string | undefined {
    return this.cache[bank]?.token;
  }

  /** Сохранить токен банка (expiresInSec по умолчанию 1 час) */
  setToken(bank: string, token: string, expiresInSec = 3600) {
    this.ensureBankEntry(bank);
    this.cache[bank].token = token;
    this.cache[bank].tokenExpiresAt = Date.now() + expiresInSec * 1000;
    console.log(`🔐 [bankCache] Saved token for ${bank} (expires in ${expiresInSec}s)`);
  }

  /** Проверяет, есть ли действующее согласие */
  hasValidConsent(bank: string, type: ConsentType): boolean {
    const consent = this.cache[bank]?.consents?.[type];
    if (!consent?.id) return false;
    if (!consent.expiresAt) return true; // нет времени жизни — считаем валидным
    return Date.now() < consent.expiresAt;
  }

  /** Получить согласие */
  getConsent(bank: string, type: ConsentType): string | undefined {
    return this.cache[bank]?.consents?.[type]?.id;
  }

  /** Сохранить согласие (expiresInSec по умолчанию 90 дней) */
  setConsent(bank: string, type: ConsentType, id: string, expiresInSec = 90 * 24 * 3600) {
    this.ensureBankEntry(bank);
    this.cache[bank].consents[type] = {
      id,
      expiresAt: expiresInSec ? Date.now() + expiresInSec * 1000 : undefined,
    };
    console.log(`✅ [bankCache] Saved consent (${type}) for ${bank} (expires in ${expiresInSec}s)`);
  }

  /** Удалить конкретное согласие */
  clearConsent(bank: string, type: ConsentType) {
    if (this.cache[bank]?.consents?.[type]) {
      delete this.cache[bank].consents[type];
      console.log(`🗑️ [bankCache] Cleared consent (${type}) for ${bank}`);
    }
  }

  /** Очистить кэш (например, при logout) */
  clear() {
    this.cache = {};
    console.log('🗑️ [bankCache] Cleared all cache');
  }
}

export const bankCache = new BankCache();
