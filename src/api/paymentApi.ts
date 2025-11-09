// src/api/paymentApi.ts
import { apiRequest, getBankToken} from './accountApi';

const API_CONFIG = {
  baseUrl: 'https://abank.open.bankingapi.ru',
  clientId: 'team050',
  clientSecret: 'hNv1NlYR4kh0RHUIhnUqNBC5sO9WR0TF',
  requestingBank: 'team050',
  requestingBankName: 'Team 050 App'
};


/**
 * Создание согласия на перевод (payment consent)
 * @param amount сумма перевода
 * @param debtorAccount счёт отправителя
 * @param creditorAccount счёт получателя
 * @param creditorName имя получателя
 * @returns paymentConsentId
 */
export const createPaymentConsent = async (
  amount: number,
  debtorAccount: string,
  creditorAccount: string,
  creditorName?: string
): Promise<string> => {
  console.log('💳 [createPaymentConsent] Запрашиваем согласие на перевод...');

  const token = await getBankToken('abank');

  const body: any = {
    requesting_bank: API_CONFIG.requestingBank,
    client_id: `${API_CONFIG.clientId}-1`,
    consent_type: 'single_use',
    amount,
    debtor_account: debtorAccount,
    creditor_account: creditorAccount,
    creditor_name: creditorName || 'Неизвестный получатель',
    reference: 'Перевод через OpenBanking API',
  };

  const url = '/payment-consents/request';

  console.log('🌐 [createPaymentConsent] POST', url, body);

  const data = await apiRequest<any>('abank', url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!data?.consent_id) {
    throw new Error('❌ [createPaymentConsent] consent_id не получен от сервера');
  }

  console.log(`✅ [createPaymentConsent] Согласие успешно создано: ${data.consent_id}`);
  return data.consent_id;
};

/**
 * Создание перевода (внутрибанковского или межбанковского)
 * @param amount сумма перевода
 * @param debtorAccountId идентификатор счёта отправителя
 * @param creditorAccountId идентификатор счёта получателя
 * @param bankCode код банка получателя (vbank, abank, sbank)
 */
export const makePayment = async (
  amount: number,
  debtorAccountId: string,
  creditorAccountId: string,
  bankCode: 'vbank' | 'abank' | 'sbank' = 'vbank'
): Promise<any> => {
  console.log('💸 [makePayment] Инициализация перевода...');

  const token = await getBankToken('abank');

  // 1️⃣ Создаём согласие на перевод
  const paymentConsentId = await createPaymentConsent(
    amount,
    debtorAccountId,
    creditorAccountId,
    'Получатель OpenBanking'
  );

  // 2️⃣ Формируем тело платежа
  const paymentBody = {
    data: {
      initiation: {
        instructedAmount: {
          amount: amount.toFixed(2),
          currency: 'RUB',
        },
        debtorAccount: {
          schemeName: 'RU.CBR.PAN',
          identification: debtorAccountId,
        },
        creditorAccount: {
          schemeName: 'RU.CBR.PAN',
          identification: creditorAccountId,
          bank_code: bankCode, // добавляем только для межбанковского перевода
        },
      },
    },
  };

  const url = `/payments?client_id=${API_CONFIG.clientId}-1`;

  console.log('🌐 [makePayment] POST', url, paymentBody);

  const paymentData = await apiRequest<any>('abank', url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Payment-Consent-Id': paymentConsentId,
      'X-Requesting-Bank': API_CONFIG.requestingBank,
      'X-Fapi-Interaction-Id': `${API_CONFIG.clientId}-tx-${Date.now()}`,
    },
    body: JSON.stringify(paymentBody),
  });

  if (!paymentData || !paymentData.data) {
    throw new Error('❌ [makePayment] Ошибка при выполнении перевода');
  }

  console.log('✅ [makePayment] Платёж успешно создан:', paymentData);
  return paymentData;
};

/**
 * Проверка статуса платежа
 * @param paymentId идентификатор платежа
 */
export const getPaymentStatus = async (paymentId: string): Promise<any> => {
  console.log(`🔍 [getPaymentStatus] Проверяем статус платежа ${paymentId}`);

  const token = await getBankToken('abank');

  const url = `/payments/${paymentId}?client_id=${API_CONFIG.clientId}-1`;

  const data = await apiRequest<any>('abank', url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Requesting-Bank': API_CONFIG.requestingBank,
    },
  });

  console.log('📊 [getPaymentStatus] Статус платежа:', data);
  return data;
};
