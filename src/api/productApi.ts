// src/api/productApi.ts
import { apiRequest, getBankToken} from './accountApi';

const API_CONFIG = {
  baseUrl: 'https://abank.open.bankingapi.ru',
  clientId: 'team050',
  clientSecret: 'hNv1NlYR4kh0RHUIhnUqNBC5sO9WR0TF',
  requestingBank: 'team050',
  requestingBankName: 'Team 050 App'
};

/**
 * Создаёт согласие на управление продуктами (депозиты, карты, кредиты)
 * @returns Идентификатор согласия (productAgreementConsentId)
 */
export const createProductConsent = async (): Promise<string> => {
  console.log('🧾 [createProductConsent] Запрашиваем согласие на управление продуктами...');

  const token = await getBankToken('abank');

  const body = {
    requesting_bank: API_CONFIG.requestingBank,
    client_id: `${API_CONFIG.clientId}-1`,
    read_product_agreements: true,
    open_product_agreements: true,
    close_product_agreements: true,
    valid_until: '2025-12-31T23:59:59',
    reason: 'Финансовый агрегатор для управления продуктами',
  };

  const url = '/product-agreements/consents/request';
  console.log('🌐 [createProductConsent] POST', url, body);

  const data = await apiRequest<any>('abank', url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!data?.consent_id) {
    throw new Error('❌ [createProductConsent] consent_id не получен от сервера');
  }

  console.log(`✅ [createProductConsent] Согласие успешно создано: ${data.consent_id}`);
  return data.consent_id;
};

/**
 * Получение списка продуктов (депозиты, кредиты, карты)
 * @param consentId - ID согласия (опционально, создаётся автоматически, если не передан)
 */
export const getProducts = async (consentId?: string): Promise<any[]> => {
  console.log('💼 [getProducts] Получаем список продуктов клиента...');

  const token = await getBankToken('abank');
  const productConsent = consentId || (await createProductConsent());

  const url = `/product-agreements?client_id=${API_CONFIG.clientId}-1`;
  console.log('🌐 [getProducts] GET', url);

  const data = await apiRequest<any>('abank', url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Requesting-Bank': API_CONFIG.requestingBank,
      'X-Product-Agreement-Consent-Id': productConsent,
    },
  });

  const products = data?.data?.products || data?.data?.agreements || [];
  if (!Array.isArray(products)) {
    console.warn('⚠️ [getProducts] Сервер не вернул список продуктов');
    return [];
  }

  console.log(`✅ [getProducts] Получено ${products.length} продуктов`);
  return products.map((p: any) => ({
    id: p.product_id || p.id,
    type: p.product_type || p.type || 'unknown',
    name: p.product_name || p.name,
    currency: p.currency || 'RUB',
    amount: parseFloat(p.balance?.amount ?? p.amount ?? '0'),
    status: p.status || 'active',
    openDate: p.open_date || p.startDate || null,
    closeDate: p.close_date || p.endDate || null,
  }));
};
