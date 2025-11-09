// модели данных (TypeScript)
export type Account = {
  id: string;
  provider: string;
  providerName: string;
  currency: string;
  balance: number;
  lastUpdated: string;
};

export type Transaction = {
  id: string;
  accountId: string;
  amount: number;
  currency: string;
  type: 'debit' | 'credit';
  merchant?: string;
  category?: string;
  date: string;
  notes?: string;
};

export type ChatMessage = {
  id: string;
  from: 'user' | 'bot';
  text: string;
  timestamp: string;
};

export type AnalyticsSummary = {
  periodStart: string;
  periodEnd: string;
  totalIncome: number;
  totalExpense: number;
  categories: { category: string; amount: number; percent: number }[];
};

export interface AnalyticsCategory {
  category: string;
  amount: number;
  percent: number;
}

export type Offer = {
  id: string;
  title: string;
  description: string;
  partner: string;
  cashbackPercent?: number;
  cashbackFixed?: number;
  conditions?: string;
  validFrom: string;
  validTo: string;
  tags?: string[];
  active: boolean;
};
