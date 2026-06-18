/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Transaction } from '../types';
import { TrendingDown, TrendingUp, Wallet, Percent, DollarSign, Activity } from 'lucide-react';

interface OverviewProps {
  transactions: Transaction[];
}

export default function Overview({ transactions }: OverviewProps) {
  // Calculations
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');
  const incomeTransactions = transactions.filter((t) => t.type === 'income');

  const totalExpense = expenseTransactions.reduce((acc, curr) => acc + curr.amount, 0);
  const totalIncome = incomeTransactions.reduce((acc, curr) => acc + curr.amount, 0);
  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

  const fmtCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="overview-card-container">
      {/* CARD 1: TOTAL OUTFLOW (EXPENSE) */}
      <div 
        id="overview-card-expense"
        className="relative overflow-hidden rounded-2xl glass-card p-6 transition-all hover:border-white/20 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
      >
        <div className="absolute right-0 top-0 h-24 w-24 translate-x-4 -translate-y-4 rounded-full bg-rose-500/5 blur-3xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-400">Total Outflow</span>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
            <TrendingDown className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-2xl font-bold tracking-tight text-white font-mono">
            {fmtCurrency(totalExpense)}
          </h3>
          <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
            <Activity className="h-3 w-3 text-rose-400" />
            From {expenseTransactions.length} debit entries
          </p>
        </div>
      </div>

      {/* CARD 2: TOTAL INFLOW (INCOME) */}
      <div 
        id="overview-card-income"
        className="relative overflow-hidden rounded-2xl glass-card p-6 transition-all hover:border-white/20 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
      >
        <div className="absolute right-0 top-0 h-24 w-24 translate-x-4 -translate-y-4 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-400">Total Inflow</span>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-2xl font-bold tracking-tight text-white font-mono">
            {fmtCurrency(totalIncome)}
          </h3>
          <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
            <DollarSign className="h-3 w-3 text-emerald-400" />
            From {incomeTransactions.length} deposit entries
          </p>
        </div>
      </div>

      {/* CARD 3: NET SAVINGS */}
      <div 
        id="overview-card-savings"
        className="relative overflow-hidden rounded-2xl glass-card p-6 transition-all hover:border-white/20 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
      >
        <div className="absolute right-0 top-0 h-24 w-24 translate-x-4 -translate-y-4 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-400">Net Surplus</span>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
            <Wallet className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className={`text-2xl font-bold tracking-tight font-mono ${netSavings >= 0 ? 'text-indigo-400' : 'text-rose-400'}`}>
            {fmtCurrency(netSavings)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {netSavings >= 0 ? 'Surplus pocket reserves' : 'Deficit / overspending trend'}
          </p>
        </div>
      </div>

      {/* CARD 4: SAVINGS RATE */}
      <div 
        id="overview-card-rate"
        className="relative overflow-hidden rounded-2xl glass-card p-6 transition-all hover:border-white/20 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
      >
        <div className="absolute right-0 top-0 h-24 w-24 translate-x-4 -translate-y-4 rounded-full bg-purple-500/5 blur-3xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-400">Savings Rate</span>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
            <Percent className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-2xl font-bold tracking-tight text-purple-400 font-mono">
            {savingsRate.toFixed(1)}%
          </h3>
          <div className="mt-2 w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${savingsRate > 25 ? 'bg-emerald-500' : savingsRate > 0 ? 'bg-indigo-500' : 'bg-rose-500'}`}
              style={{ width: `${Math.max(0, Math.min(100, savingsRate))}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
