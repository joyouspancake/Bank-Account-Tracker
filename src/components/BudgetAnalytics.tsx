/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction, Budget } from '../types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, 
  AreaChart, Area, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { AlertTriangle, Pencil, Check, Sparkles } from 'lucide-react';

interface BudgetAnalyticsProps {
  transactions: Transaction[];
  budgets: Budget[];
  onUpdateBudget: (category: string, newLimit: number) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#F59E0B',       // Amber
  'Shopping & Retail': '#EC4899',   // Pink
  'Groceries': '#10B981',           // Emerald
  'Utilities & Bills': '#06B6D4',   // Cyan
  'Housing & Rent': '#6366F1',       // Indigo
  'Auto & Transport': '#EF4444',     // Red
  'Entertainment & Leisure': '#A855F7', // Purple
  'Healthcare & Medical': '#14B8A6', // Teal
  'Travel & Hospitality': '#F43F5E', // Rose
  'Income & Salary': '#22C55E',      // Green
  'Other / Uncategorized': '#64748B' // Slate
};

export default function BudgetAnalytics({ transactions, budgets, onUpdateBudget }: BudgetAnalyticsProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  // 1. Process category distribution (expenses only)
  const expenseTx = transactions.filter(t => t.type === 'expense');

  const categoryAggregation = expenseTx.reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const distributionData = Object.entries(categoryAggregation).map(([category, value]) => ({
    name: category,
    value: parseFloat(value.toFixed(2)),
    color: CATEGORY_COLORS[category] || '#94A3B8'
  })).sort((a, b) => b.value - a.value);

  // 2. Process daily trend
  const sortedTx = [...expenseTx].sort((a, b) => a.date.localeCompare(b.date));
  const dailyAggregation = sortedTx.reduce<Record<string, number>>((acc, t) => {
    // Only map if date is valid
    const dateStr = t.date || 'Unknown';
    // Format YYYY-MM-DD -> MM/DD for visual simplicity
    const displayDate = dateStr.length === 10 ? dateStr.substring(5) : dateStr;
    acc[displayDate] = (acc[displayDate] || 0) + t.amount;
    return acc;
  }, {});

  const dailyTrendData = Object.entries(dailyAggregation).map(([date, amount]) => ({
    date,
    amount: parseFloat(amount.toFixed(2))
  }));

  const startEdit = (category: string, currentLimit: number) => {
    setEditingCategory(category);
    setEditValue(currentLimit.toString());
  };

  const saveEdit = (category: string) => {
    const val = parseFloat(editValue);
    if (!isNaN(val) && val >= 0) {
      onUpdateBudget(category, val);
    }
    setEditingCategory(null);
  };

  const fmtCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  const totalExpense = distributionData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="budget-analytics-dashboard">
      
      {/* DONUT: CATEGORY DISTRIBUTION */}
      <div 
        id="analytics-donut-section"
        className="lg:col-span-4 rounded-2xl glass-panel p-6 flex flex-col justify-between"
      >
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            Allocations
          </h3>
          <p className="text-xs text-slate-400 mt-1">Relative distribution of debit outflows</p>
        </div>

        <div className="h-[240px] w-full mt-4 flex items-center justify-center">
          {distributionData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(9, 9, 11, 0.85)',
                    backdropFilter: 'blur(8px)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: '#F8FAFC'
                  }}
                  itemStyle={{ color: '#E2E8F0' }}
                  formatter={(value: any) => [`$${value}`, 'Amount']}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-sm text-slate-500 font-mono italic">No debit transactions loaded</div>
          )}
        </div>

        {/* Legend pills */}
        <div className="mt-4 space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
          {distributionData.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: item.color }} />
                <span className="truncate max-w-[130px]">{item.name}</span>
              </div>
              <span className="font-mono text-slate-400 font-semibold">
                {fmtCurrency(item.value)} ({totalExpense > 0 ? ((item.value / totalExpense) * 100).toFixed(0) : '0'}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* AREA CHART: DAILY SPEND TRANSIENTS */}
      <div 
        id="analytics-trend-section"
        className="lg:col-span-8 rounded-2xl glass-panel p-6 flex flex-col justify-between"
      >
        <div>
          <h3 className="text-lg font-semibold text-white">Daily Outflow Trend</h3>
          <p className="text-xs text-slate-400 mt-1">Chronological aggregate tracking of statement spending</p>
        </div>

        <div className="h-[240px] w-full mt-4">
          {dailyTrendData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  stroke="#64748B" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#64748B" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(9, 9, 11, 0.85)',
                    backdropFilter: 'blur(8px)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: '#F8FAFC'
                  }}
                  itemStyle={{ color: '#E2E8F0' }}
                  formatter={(value: any) => [`$${value}`, 'Outflow']}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#6366F1" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorAmount)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-500 font-mono italic">
              Awaiting parsed timeline data...
            </div>
          )}
        </div>

        {/* Quick analytics summary row */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10 text-center">
          <div>
            <span className="block text-slate-500 text-[10px] uppercase font-bold tracking-wider">Timeline Spanned</span>
            <span className="font-mono text-sm text-slate-300 font-semibold">
              {dailyTrendData.length > 0 ? `${dailyTrendData.length} active days` : 'N/A'}
            </span>
          </div>
          <div>
            <span className="block text-slate-500 text-[10px] uppercase font-bold tracking-wider">Avg Spend / Day</span>
            <span className="font-mono text-sm text-slate-300 font-semibold text-indigo-400">
              {dailyTrendData.length > 0 ? fmtCurrency(totalExpense / dailyTrendData.length) : '$0.00'}
            </span>
          </div>
          <div>
            <span className="block text-slate-500 text-[10px] uppercase font-bold tracking-wider">Peak Daily Spend</span>
            <span className="font-mono text-sm text-slate-300 font-semibold text-rose-400">
              {dailyTrendData.length > 0 ? fmtCurrency(Math.max(...dailyTrendData.map(d => d.amount))) : '$0.00'}
            </span>
          </div>
        </div>
      </div>

      {/* DATA CARD: BUDGET COMPLIANCE & LIMIT EDITING */}
      <div 
        id="analytics-compliance-section"
        className="col-span-1 lg:col-span-12 rounded-2xl glass-panel p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-white">Budget Compliance</h3>
            <p className="text-xs text-slate-400 mt-1">Evaluate statement outputs against targeted budget thresholds</p>
          </div>
          <div className="text-xs bg-white/5 border border-white/10 text-slate-400 py-1 px-2.5 rounded-full font-mono flex items-center gap-1.5 self-start">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            Alerts prompt at 80% limit
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((b) => {
            const actualSpent = categoryAggregation[b.category] || 0;
            const percentage = b.limit > 0 ? (actualSpent / b.limit) * 100 : 0;
            const isNearingLimit = percentage >= 80 && percentage < 100;
            const isExceeded = percentage >= 100;

            const pillColor = isExceeded
              ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
              : isNearingLimit
              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20';

            return (
              <div 
                key={b.category} 
                className="glass-card p-4 rounded-xl flex flex-col justify-between hover:border-white/25 transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0" 
                      style={{ backgroundColor: CATEGORY_COLORS[b.category] || '#94A3B8' }} 
                    />
                    <h4 className="text-sm font-medium text-slate-200">{b.category}</h4>
                  </div>
                  <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full font-semibold ${pillColor}`}>
                    {isExceeded ? 'Exceeded' : isNearingLimit ? 'Warning' : 'Healthy'}
                  </span>
                </div>

                <div className="mt-4 flex justify-between items-baseline font-mono">
                  <div className="text-xs text-slate-400">
                    <span className="text-sm font-bold text-white">{fmtCurrency(actualSpent)}</span> / {fmtCurrency(b.limit)}
                  </div>
                  <span className="text-xs text-slate-400 font-semibold">{percentage.toFixed(0)}%</span>
                </div>

                {/* Progress bar */}
                <div className="mt-2 w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${isExceeded ? 'bg-rose-500' : isNearingLimit ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min(100, percentage)}%` }}
                  />
                </div>

                {/* Inline budget limit editor */}
                <div className="mt-3 pt-3 border-t border-white/10 flex justify-between items-center">
                  {editingCategory === b.category ? (
                    <div className="flex items-center gap-2 w-full">
                      <span className="text-xs text-slate-400 font-mono">$</span>
                      <input
                        type="number"
                        className="w-full text-xs font-mono bg-black/40 border border-white/10 text-white rounded px-2 py-1 focus:ring-1 focus:ring-indigo-500 outline-none"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        autoFocus
                      />
                      <button
                        onClick={() => saveEdit(b.category)}
                        className="p-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white transition shrink-0"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-[10px] text-slate-500">Target limit</span>
                      <button
                        onClick={() => startEdit(b.category, b.limit)}
                        className="text-[10px] font-mono text-indigo-400 hover:text-indigo-300 transition flex items-center gap-1"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit Limit
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
