/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction } from '../types';
import { 
  Search, ArrowUpDown, Filter, Trash2, Plus, 
  Tag, Info, Check, Sparkles, X, PlusCircle 
} from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onUpdateCategory: (id: string, category: string) => void;
  onDeleteTransaction: (id: string) => void;
  onAddTransaction: (newTx: Omit<Transaction, 'confidence'>) => void;
}

const CATEGORIES = [
  'Food & Dining',
  'Shopping & Retail',
  'Groceries',
  'Utilities & Bills',
  'Housing & Rent',
  'Auto & Transport',
  'Entertainment & Leisure',
  'Healthcare & Medical',
  'Travel & Hospitality',
  'Income & Salary',
  'Other / Uncategorized'
];

export default function TransactionList({ 
  transactions, 
  onUpdateCategory, 
  onDeleteTransaction, 
  onAddTransaction 
}: TransactionListProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  
  // Sorting state
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'merchant'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Manual Transaction Mode state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newDescription, setNewDescription] = useState('');
  const [newMerchant, setNewMerchant] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newType, setNewType] = useState<'expense' | 'income'>('expense');
  const [newCategory, setNewCategory] = useState('Food & Dining');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(newAmount);
    if (!newDescription.trim() || !newMerchant.trim() || isNaN(parsedAmount) || parsedAmount <= 0) {
      alert("Please fill all fields accurately with positive amounts.");
      return;
    }

    onAddTransaction({
      id: `manual-${Date.now()}`,
      date: newDate,
      description: newDescription,
      merchant: newMerchant,
      amount: parsedAmount,
      type: newType,
      category: newCategory,
      explanation: 'Manually logged by user.'
    });

    // Reset Form
    setNewDescription('');
    setNewMerchant('');
    setNewAmount('');
    setShowAddForm(false);
  };

  const toggleSort = (field: 'date' | 'amount' | 'merchant') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Filter and sort items
  const filteredTransactions = transactions
    .filter((tx) => {
      const matchSearch = 
        tx.description.toLowerCase().includes(search.toLowerCase()) ||
        tx.merchant.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'All' || tx.category === categoryFilter;
      const matchType = typeFilter === 'All' || tx.type === typeFilter.toLowerCase();
      return matchSearch && matchCategory && matchType;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') {
        comparison = a.date.localeCompare(b.date);
      } else if (sortBy === 'amount') {
        comparison = a.amount - b.amount;
      } else if (sortBy === 'merchant') {
        comparison = a.merchant.localeCompare(b.merchant);
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const fmtCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  return (
    <div className="rounded-2xl glass-panel p-6" id="ledger-section">
      
      {/* HEADER CONTROLS */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            Statement ledger
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Review, filter, and adjust categoric placements in real-time
          </p>
        </div>

        {/* Buttons for interactive controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="text-xs text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/15 border border-indigo-500/30 font-medium rounded-lg px-4 py-2 transition flex items-center gap-1.5 shrink-0"
          >
            {showAddForm ? <X className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
            {showAddForm ? 'Close manual panel' : 'Add manual transaction'}
          </button>
        </div>
      </div>

      {/* QUICK ADD COLLAPSIBLE FORM */}
      {showAddForm && (
        <form 
          onSubmit={handleAdd} 
          className="mt-4 p-4 border border-white/10 bg-white/5 rounded-xl space-y-4 animate-fadeIn"
          id="manual-add-form"
        >
          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
            <Plus className="h-4 w-4 text-indigo-400" />
            New Manual Entry
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* TYPE selector */}
            <div className="flex flex-col">
              <label className="text-[10px] text-slate-500 font-bold mb-1">Transaction Type</label>
              <select
                className="bg-black/45 border border-white/10 text-slate-200 text-xs rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                value={newType}
                onChange={(e) => setNewType(e.target.value as 'expense' | 'income')}
              >
                <option value="expense">Debit (Expense)</option>
                <option value="income">Credit (Income)</option>
              </select>
            </div>

            {/* DATE */}
            <div className="flex flex-col">
              <label className="text-[10px] text-slate-500 font-bold mb-1">Transaction Date</label>
              <input
                type="date"
                required
                className="bg-black/45 border border-white/10 text-slate-200 text-xs rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
              />
            </div>

            {/* MERCHANT */}
            <div className="flex flex-col col-span-1 md:col-span-2 lg:col-span-1">
              <label className="text-[10px] text-slate-500 font-bold mb-1">Merchant / Vendor</label>
              <input
                type="text"
                placeholder="e.g. Starbucks #920"
                required
                className="bg-black/45 border border-white/10 text-slate-200 placeholder-slate-705 text-xs rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                value={newMerchant}
                onChange={(e) => setNewMerchant(e.target.value)}
              />
            </div>

            {/* DESCRIPTION */}
            <div className="flex flex-col col-span-1 md:col-span-2 lg:col-span-1">
              <label className="text-[10px] text-slate-500 font-bold mb-1">Raw Memo Description</label>
              <input
                type="text"
                placeholder="e.g. STARBUCS_920_ONLINE_FEE"
                required
                className="bg-black/45 border border-white/10 text-slate-200 placeholder-slate-705 text-xs rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>

            {/* AMOUNT */}
            <div className="flex flex-col">
              <label className="text-[10px] text-slate-500 font-bold mb-1">Amount ($ USD)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                required
                className="bg-black/45 border border-white/10 text-slate-200 placeholder-slate-705 text-xs rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
              />
            </div>

            {/* CATEGORY */}
            <div className="flex flex-col">
              <label className="text-[10px] text-slate-500 font-bold mb-1">Category placement</label>
              <select
                className="bg-black/45 border border-white/10 text-slate-200 text-xs rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-5 py-2.5 rounded-lg transition"
            >
              Add Entry
            </button>
          </div>
        </form>
      )}

      {/* FILTER & SEARCH ROW */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3" id="ledger-filters">
        
        {/* Search */}
        <div className="relative md:col-span-5">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search memo description or merchant..."
            className="w-full bg-black/25 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-white/20 transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Type Filter */}
        <div className="relative md:col-span-3">
          <select
            className="w-full bg-black/25 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-slate-300 focus:outline-none focus:border-white/20 appearance-none outline-none"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All types (Withdraw / Deposit)</option>
            <option value="Expense">Deploys (Debit/Outflow)</option>
            <option value="Income">Surpluses (Credit/Inflow)</option>
          </select>
        </div>

        {/* Category Filter */}
        <div className="relative md:col-span-4">
          <select
            className="w-full bg-black/25 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-slate-300 focus:outline-none focus:border-white/20 appearance-none outline-none"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* LEDGER TABLE */}
      <div className="mt-6 overflow-hidden border border-white/10 rounded-xl bg-black/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-[10px] text-slate-400 font-bold uppercase tracking-widest border-b border-white/10">
                <th className="py-3 px-4">
                  <button 
                    onClick={() => toggleSort('date')} 
                    className="flex items-center gap-1.5 hover:text-white transition"
                  >
                    Date
                    <ArrowUpDown className="h-3 w-3 text-slate-500" />
                  </button>
                </th>
                <th className="py-3 px-4">
                  <button 
                    onClick={() => toggleSort('merchant')} 
                    className="flex items-center gap-1.5 hover:text-white transition"
                  >
                    Merchant / Memo
                    <ArrowUpDown className="h-3 w-3 text-slate-500" />
                  </button>
                </th>
                <th className="py-3 px-4">
                  Category (Real-time override)
                </th>
                <th className="py-3 px-4 text-right">
                  <button 
                    onClick={() => toggleSort('amount')} 
                    className="flex items-center gap-1.5 hover:text-white transition justify-end ml-auto"
                  >
                    Amount
                    <ArrowUpDown className="h-3 w-3 text-slate-500" />
                  </button>
                </th>
                <th className="py-3 px-4 text-center shrink-0">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-xs">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  
                  // Score-based coloring
                  const confidenceColor = tx.confidence >= 0.9 
                    ? 'text-emerald-400' 
                    : tx.confidence >= 0.7 
                    ? 'text-amber-400' 
                    : 'text-slate-500';

                  return (
                    <tr 
                      key={tx.id} 
                      className="hover:bg-white/5 transition group"
                    >
                      {/* DATE */}
                      <td className="py-4 px-4 font-mono text-slate-400 truncate max-w-[95px]">
                        {tx.date}
                      </td>

                      {/* MERCHANT & DESCRIPTION */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-white tracking-tight">{tx.merchant}</span>
                          <span className="text-[10px] text-slate-500 font-mono italic truncate max-w-[200px]" title={tx.description}>
                            {tx.description}
                          </span>
                        </div>
                      </td>

                      {/* CATEGORY ASSIGNMENT */}
                      <td className="py-2 px-4">
                        <div className="flex items-center gap-2">
                          <select
                            className="bg-black/40 hover:bg-black/50 border border-white/10 text-[11px] text-slate-200 rounded-lg p-1.5 focus:ring-1 focus:ring-indigo-500 outline-none w-[180px] transition"
                            value={tx.category}
                            onChange={(e) => onUpdateCategory(tx.id, e.target.value)}
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                          
                          {/* Confidence helper tooltip */}
                          {tx.confidence !== undefined && (
                            <div className="relative group/tooltip flex items-center">
                              <span className="cursor-help text-slate-400 hover:text-slate-200">
                                <Info className="h-3.5 w-3.5" />
                              </span>
                              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover/tooltip:block bg-black/90 border border-white/15 text-[10px] text-slate-300 p-2.5 rounded-lg shadow-xl w-[200px] z-20 backdrop-blur-md">
                                <div className="font-semibold flex items-center gap-1 font-mono">
                                  <Sparkles className="h-3 w-3 text-indigo-400" />
                                  AI Confidence: <span className={confidenceColor}>{(tx.confidence * 100).toFixed(0)}%</span>
                                </div>
                                <p className="mt-1 leading-normal text-slate-400 font-sans italic">
                                  "{tx.explanation || 'Automatically grouped based on transaction name keywords.'}"
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* AMOUNT */}
                      <td className={`py-4 px-4 text-right font-mono font-bold ${isIncome ? 'text-emerald-400' : 'text-slate-200'}`}>
                        {isIncome ? '+' : '-'}{fmtCurrency(tx.amount)}
                      </td>

                      {/* DELETE ACTION */}
                      <td className="py-4 px-4 text-center shrink-0">
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 transition"
                          title="Delete entry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 text-xs italic font-mono">
                    No transactions match current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer aggregate counts */}
        <div className="bg-white/5 border-t border-white/10 px-4 py-3 text-xs text-slate-500 flex justify-between font-mono">
          <span>Showing {filteredTransactions.length} of {transactions.length} entries</span>
          <span className="font-semibold text-slate-400">
            Filtered spend sums: {fmtCurrency(filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0))}
          </span>
        </div>
      </div>

    </div>
  );
}
