// src/api/offerApi.ts
/**
 * API для получения маркетинговых предложений (кешбэки, акции, партнёрские программы)
 */

export type Offer = {
  id: string;
  title: string;
  description: string;
  partner: string;
  cashbackPercent: number;
  validFrom: string;
  validTo: string;
  active: boolean;
};

const OFFERS_URL = 'http://31.207.77.139:8000/offers/';

/**
 * Получение всех предложений (акций / кешбэков)
 */
export const getOffers = async (): Promise<Offer[]> => {
  console.log('🎁 [getOffers] Загружаем список предложений...');

  try {
    const response = await fetch(OFFERS_URL, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Ошибка при запросе: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      console.warn('⚠️ [getOffers] Сервер вернул неожиданный формат данных:', data);
      return [];
    }

    const offers: Offer[] = data.map((o) => ({
      id: o.id,
      title: o.title,
      description: o.description,
      partner: o.partner,
      cashbackPercent: parseFloat(o.cashback_percent ?? '0'),
      validFrom: o.valid_from,
      validTo: o.valid_to,
      active: Boolean(o.active),
    }));

    console.log(`✅ [getOffers] Получено ${offers.length} предложений`);
    return offers;
  } catch (error) {
    console.error('❌ [getOffers] Ошибка при получении предложений:', error);
    throw error;
  }
};

/**
 * Получение только активных предложений (по флагу active и дате действия)
 */
export const getActiveOffers = async (): Promise<Offer[]> => {
  console.log('✨ [getActiveOffers] Загружаем только активные предложения...');

  const allOffers = await getOffers();
  const now = new Date();

  const activeOffers = allOffers.filter((offer) => {
    const from = new Date(offer.validFrom);
    const to = new Date(offer.validTo);
    return (
      offer.active &&
      from <= now &&
      to >= now
    );
  });

  console.log(`✅ [getActiveOffers] Найдено ${activeOffers.length} активных предложений`);
  return activeOffers;
};
