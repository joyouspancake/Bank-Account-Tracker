/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Transaction {
  id: string;
  date: string;       // Format: YYYY-MM-DD
  description: string; // Original raw description
  merchant: string;    // Cleaned merchant name
  amount: number;      // Numerical amount
  type: 'expense' | 'income';
  category: string;    // Standard category (e.g. Food & Dining, Utilities, Shopping)
  confidence: number;  // 0.0 to 1.0 confidence of classification
  explanation?: string; // Reason why this category was selected
}

export interface Budget {
  category: string;
  limit: number;
}

export interface StatementSample {
  id: string;
  name: string;
  bankName: string;
  rawText: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SpendAnalytics {
  totalExpense: number;
  totalIncome: number;
  netSavings: number;
  savingsRate: number;
  categoryTotals: Record<string, number>;
  dailyTrend: { date: string; amount: number }[];
}
