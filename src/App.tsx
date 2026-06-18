/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction, Budget } from './types';
import { 
  DEFAULT_BUDGETS, 
  MOCK_TRANSACTIONS, 
  STATEMENT_SAMPLES 
} from './data/samples';

// Components
import Overview from './components/Overview';
import BudgetAnalytics from './components/BudgetAnalytics';
import TransactionList from './components/TransactionList';
import StatementUpload from './components/StatementUpload';
import AIAssistant from './components/AIAssistant';

// Icons
import { 
  LayoutDashboard, Receipt, MessageSquareCode, Sparkles, 
  Wallet, Eye, EyeOff, CheckCircle2, RefreshCw, AlertCircle
} from 'lucide-react';

export default function App() {
  // Pre-seed with Chase Checking statement on launch
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS['chase-checking']);
  const [budgets, setBudgets] = useState<Budget[]>(DEFAULT_BUDGETS);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'ledger' | 'advisor'>('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Controls collapse of the statement upload panel to free up desktop space
  const [showUploadZone, setShowUploadZone] = useState(true);
  
  // Track currently active bank branding header
  const [activeBankContext, setActiveBankContext] = useState<string>('Chase Total Checking January (Preloaded)');

  // 1. Trigger Gemini API parser from Express server
  const handleParseStatement = async (rawText: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/categorize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rawText }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Server reported a parsing anomaly.');
      }

      if (data.success && Array.isArray(data.transactions)) {
        setTransactions(data.transactions);
        setActiveBankContext('Parsed Custom Statement');
        // Automatically switch view to ledger so they see the result immediately
        setActiveTab('overview');
        // Collapse upload screen to give clean breathing space
        setShowUploadZone(false);
      } else {
        throw new Error('AI statement output was not structured correctly.');
      }
    } catch (err: any) {
      console.error('Error uploading statement:', err);
      setErrorMsg(err.message || 'Connecting with categorization servers failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Loads local mock dataset instantly
  const handleLoadSample = (sampleId: string) => {
    const matchedSampleText = STATEMENT_SAMPLES.find(s => s.id === sampleId);
    if (matchedSampleText && MOCK_TRANSACTIONS[sampleId]) {
      setTransactions(MOCK_TRANSACTIONS[sampleId]);
      setActiveBankContext(`${matchedSampleText.name} (Preloaded)`);
      setErrorMsg(null);
    }
  };

  // 3. User updates target category budgets
  const handleUpdateBudget = (category: string, newLimit: number) => {
    setBudgets((prevBudgets) =>
      prevBudgets.map((b) => (b.category === category ? { ...b, limit: newLimit } : b))
    );
  };

  // 4. Overrides the parsed categories in real-time
  const handleUpdateCategory = (id: string, newCategory: string) => {
    setTransactions((prevTx) =>
      prevTx.map((t) => (t.id === id ? { ...t, category: newCategory, confidence: 1.0, explanation: 'Manually reclassified by user.' } : t))
    );
  };

  // 5. Removes specific line item
  const handleDeleteTransaction = (id: string) => {
    setTransactions((prevTx) => prevTx.filter((t) => t.id !== id));
  };

  // 6. Manual transaction insertion
  const handleAddTransaction = (newTx: Omit<Transaction, 'confidence'>) => {
    const fullTx: Transaction = {
      ...newTx,
      confidence: 1.0
    };
    setTransactions((prev) => [fullTx, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-200 font-sans selection:bg-indigo-500/30 selection:text-white" id="main-app-root">
      
      {/* Background Mesh Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[35%] h-[35%] bg-emerald-900/15 rounded-full blur-[100px]"></div>
      </div>
      
      {/* SHELL HEADER NAVIGATION */}
      <nav className="border-b border-white/10 bg-black/20 sticky top-0 z-50 backdrop-blur-xl" id="app-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/25">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <span className="text-sm font-bold tracking-tight text-white block">
                  Statement Spend Analytics
                </span>
                <span className="text-[10px] text-slate-500 font-medium font-mono uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-indigo-400" />
                  Gemini Categorizer Suite
                </span>
              </div>
            </div>

            {/* Middle active context tracker badge */}
            <div className="hidden md:flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-1.5 text-xs text-slate-300">
              <span className="font-semibold text-slate-400">Statement:</span>
              <span className="font-mono text-slate-200">{activeBankContext}</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400 inline-block animate-pulse ml-2" />
            </div>

            {/* Toggle import drawer button */}
            <button
              onClick={() => setShowUploadZone(!showUploadZone)}
              className="text-xs bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl px-4 py-2 border border-white/10 flex items-center gap-1.5 transition"
              id="toggle-upload-drawer"
            >
              {showUploadZone ? <EyeOff className="h-4 w-4 text-slate-400" /> : <Eye className="h-4 w-4 text-slate-400" />}
              {showUploadZone ? 'Hide statement console' : 'Upload Console'}
            </button>

          </div>
        </div>
      </nav>

      {/* CORE CONTAINER BODY */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn relative z-10" id="app-main-view">
        
        {/* COLLAPSIBLE FILE IMPORT ZONE */}
        {showUploadZone && (
          <div className="glass-panel rounded-3xl p-1 shadow-2xl" id="collapsible-upload-panel">
            <StatementUpload 
              onParseStatement={handleParseStatement}
              isLoading={isLoading}
              onLoadSample={handleLoadSample}
              errorMsg={errorMsg}
            />
          </div>
        )}

        {/* FINANCIAL SUMMARY HIGHLIGHTS */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Financial Outlook</h2>
              <p className="text-xs text-slate-400 mt-0.5">Real-time expenditure aggregate metrics parsed from active statements</p>
            </div>

            {/* Quick action: Reseed/Sync buttons */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-lime-500/10 text-lime-400 border border-lime-500/20 rounded-md px-2 py-0.5 font-mono font-bold uppercase tracking-wider">
                Stable Feed
              </span>
            </div>
          </div>

          <Overview transactions={transactions} />
        </div>

        {/* LAYOUT SPLIT: TAB SELECTION AND VIEW DISPLAY */}
        <div className="space-y-6" id="analytical-workbench">
          
          <div className="flex border-b border-white/10 justify-between items-center" id="tab-navigation">
            <div className="flex gap-4">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-3 text-xs font-semibold tracking-wide border-b-2 transition flex items-center gap-2 px-1 ${
                  activeTab === 'overview'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Overview & Budgets
              </button>
              <button
                onClick={() => setActiveTab('ledger')}
                className={`py-3 text-xs font-semibold tracking-wide border-b-2 transition flex items-center gap-2 px-1 ${
                  activeTab === 'ledger'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Receipt className="h-4 w-4" />
                Ledger Book ({transactions.length})
              </button>
              <button
                onClick={() => setActiveTab('advisor')}
                className={`py-3 text-xs font-semibold tracking-wide border-b-2 transition flex items-center gap-2 px-1 ${
                  activeTab === 'advisor'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <MessageSquareCode className="h-4 w-4" />
                AI Assistant Copilot
              </button>
            </div>
          </div>

          {/* ACTIVE VIEW CHANGER */}
          <div className="mt-4 duration-200 transition" id="workspace-viewport">
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-fadeIn">
                <BudgetAnalytics 
                  transactions={transactions} 
                  budgets={budgets}
                  onUpdateBudget={handleUpdateBudget}
                />
              </div>
            )}

            {activeTab === 'ledger' && (
              <div className="animate-fadeIn">
                <TransactionList 
                  transactions={transactions}
                  onUpdateCategory={handleUpdateCategory}
                  onDeleteTransaction={handleDeleteTransaction}
                  onAddTransaction={handleAddTransaction}
                />
              </div>
            )}

            {activeTab === 'advisor' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
                {/* Visualizer sidebar */}
                <div className="lg:col-span-4 rounded-2xl bg-slate-900/30 border border-slate-850 p-6 flex flex-col justify-between" id="advisor-sidebar">
                  <div>
                    <h4 className="text-sm font-semibold text-white">How Copilot Works</h4>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Your Financial Wealth Copilot has deep integration with the transaction categories currently visible in your statement ledger.
                    </p>
                    <ul className="text-xs text-slate-500 mt-4 space-y-2 leading-relaxed">
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Analyzes exact merchant descriptions</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Combines total category budgets</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Formulates granular custom saving targets</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-slate-800 pt-4 text-[10px] text-slate-500 leading-normal font-mono">
                    Active ledger transactions: {transactions.length} items loaded in context.
                  </div>
                </div>

                {/* Main Chat Box */}
                <div className="lg:col-span-8">
                  <AIAssistant transactions={transactions} />
                </div>
              </div>
            )}
          </div>

        </div>

      </main>

      {/* FOOTER BRACE */}
      <footer className="mt-20 py-8 border-t border-slate-900/60 text-center text-xs text-slate-600 font-mono" id="app-footer">
        <div>
          <span>Statement Spend Dashboard &bull; AI Interactive Ledger System</span>
        </div>
        <div className="mt-1 text-[10px] text-slate-600">
          Powered securely by Gemini-3.5-Flash &bull; Built in full-stack Sandboxed Container
        </div>
      </footer>

    </div>
  );
}
