// src/api/analyticsApi.ts
import { analyticsCache } from './transactionsApi';
import type { AnalyticsSummary, AnalyticsCategory } from '../types/models';

// Маппинг категорий банков на читаемые названия
const CATEGORY_MAPPING: Record<string, string> = {
  'cafe': 'Кафе и рестораны',
  'restaurant': 'Кафе и рестораны',
  'food': 'Продукты',
  'grocery': 'Продукты',
  'supermarket': 'Продукты',
  'transport': 'Транспорт',
  'fuel': 'Транспорт',
  'utilities': 'Коммунальные услуги',
  'entertainment': 'Развлечения',
  'shopping': 'Шоппинг',
  'clothing': 'Шоппинг',
  'health': 'Здоровье',
  'pharmacy': 'Здоровье',
  'subscription': 'Подписки',
  'education': 'Образование',
  'travel': 'Путешествия',
  'other': 'Прочее'
};

export const getRealAnalytics = async (): Promise<AnalyticsSummary> => {
  console.log('📊 [getRealAnalytics] Получение аналитики из реальных данных');

  const cachedData = analyticsCache.getCachedData();
  
  if (cachedData.length === 0) {
    console.warn('⚠️ Нет данных в кэше для аналитики, возвращаем пустые данные');
    return getEmptyAnalytics();
  }

  // Рассчитываем период (последние 30 дней)
  const periodEnd = new Date();
  const periodStart = new Date();
  periodStart.setDate(periodStart.getDate() - 30);

  // Фильтруем транзакции за период
  const periodTransactions = cachedData.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    return transactionDate >= periodStart && transactionDate <= periodEnd;
  });

  // Рассчитываем доходы и расходы
  let totalIncome = 0;
  let totalExpense = 0;
  const categories: Record<string, number> = {};

  periodTransactions.forEach(transaction => {
    const categoryName = CATEGORY_MAPPING[transaction.category] || 'Прочее';
    const amount = Math.abs(transaction.amount);

    if (transaction.type === 'credit') {
      totalIncome += amount;
    } else {
      totalExpense += amount;
      
      // Учитываем только расходы для категорий
      if (!categories[categoryName]) {
        categories[categoryName] = 0;
      }
      categories[categoryName] += amount;
    }
  });

  // Преобразуем в массив и рассчитываем проценты
  const totalExpenseForPercent = totalExpense || 1; // избегаем деления на ноль
  const categoryArray: AnalyticsCategory[] = Object.entries(categories)
    .map(([category, amount]) => ({
      category,
      amount: parseFloat(amount.toFixed(2)),
      percent: parseFloat(((amount / totalExpenseForPercent) * 100).toFixed(1))
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10); // Топ-10 категорий

  console.log(`📊 [getRealAnalytics] Проанализировано ${periodTransactions.length} транзакций`);

  return {
    periodStart: periodStart.toISOString(),
    periodEnd: periodEnd.toISOString(),
    totalIncome: parseFloat(totalIncome.toFixed(2)),
    totalExpense: parseFloat(totalExpense.toFixed(2)),
    categories: categoryArray,
  };
};

const getEmptyAnalytics = (): AnalyticsSummary => {
  const periodEnd = new Date();
  const periodStart = new Date();
  periodStart.setDate(periodStart.getDate() - 30);

  return {
    periodStart: periodStart.toISOString(),
    periodEnd: periodEnd.toISOString(),
    totalIncome: 0,
    totalExpense: 0,
    categories: [],
  };
};

// Функция для принудительного обновления данных
export const refreshAnalyticsData = async (): Promise<AnalyticsSummary> => {
  console.log('🔄 [refreshAnalyticsData] Принудительное обновление данных аналитики');
  
  // Очищаем кэш и загружаем свежие транзакции
  analyticsCache.clear();
  
  // Загружаем транзакции за последний месяц
  const fromDate = new Date();
  fromDate.setMonth(fromDate.getMonth() - 1);
  
  const toDate = new Date();
  
  try {
    // Импортируем здесь, чтобы избежать циклических зависимостей
    const { getAccountTransactions } = await import('./transactionsApi');
    await getAccountTransactions(undefined, fromDate.toISOString(), toDate.toISOString());
    
    return await getRealAnalytics();
  } catch (error) {
    console.error('❌ [refreshAnalyticsData] Ошибка при обновлении данных:', error);
    return getEmptyAnalytics();
  }
};