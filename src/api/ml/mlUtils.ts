// src/ml/mlUtils.ts
export const getMLFinancialData = () => {
  return {
    totalBalance: '124,500',
    mainAccount: '45,200',
    investments: '79,300',
    monthlyIncome: '85,000',
    monthlyExpenses: '67,800',
    categories: {
      food: { current: '28,450', lastMonth: '26,800', trend: 'up', mlScore: 0.76, prediction: '29,200' },
      transport: { current: '12,740', lastMonth: '11,200', trend: 'up', mlScore: 0.82, prediction: '13,100' },
      entertainment: { current: '16,950', lastMonth: '18,300', trend: 'down', mlScore: 0.64, prediction: '16,500' },
      utilities: { current: '9,660', lastMonth: '9,500', trend: 'stable', mlScore: 0.91, prediction: '9,700' }
    },
    subscriptions: [
      { name: 'Яндекс Плюс', price: 299, usage: 'high', mlRecommendation: 'keep', savingsImpact: 0.12 },
      { name: 'IVI', price: 399, usage: 'low', mlRecommendation: 'cancel', savingsImpact: 0.24 },
      { name: 'Apple Music', price: 169, usage: 'high', mlRecommendation: 'keep', savingsImpact: 0.08 }
    ],
    investmentPortfolio: [
      { name: 'Акции РФ', amount: '35,000', return: '+12%', mlRisk: 0.72, recommendation: 'hold' },
      { name: 'Облигации', amount: '25,000', return: '+7%', mlRisk: 0.35, recommendation: 'increase' },
      { name: 'ETF США', amount: '19,300', return: '+15%', mlRisk: 0.68, recommendation: 'hold' }
    ],
    goals: [
      { name: 'Резервный фонд', target: '100,000', current: '45,200', deadline: '6 месяцев', mlProbability: 0.85 },
      { name: 'Отпуск', target: '50,000', current: '15,000', deadline: '3 месяца', mlProbability: 0.45 }
    ]
  };
};

export const cleanMLResponse = (text: string) => {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/#{1,6}\s?/g, '')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1');
};

export const getMLLocalResponse = (question: string) => {
  // Минимальная локальная логика ответа
  if (question.toLowerCase().includes('баланс')) {
    const data = getMLFinancialData();
    return `Общий баланс: ${data.totalBalance}, Инвестиции: ${data.investments}, Ликвидные средства: ${data.mainAccount}`;
  }
  return '🤖 Локальная аналитика готова, но AI временно недоступен.';
};
