/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Transaction } from '../types';
import { Send, Sparkles, User, ShieldAlert, Check } from 'lucide-react';

interface AIAssistantProps {
  transactions: Transaction[];
}

const QUICK_PROMPTS = [
  "Summarize my top spending drivers & patterns.",
  "Give me 3 specific tips to save 12% off my bills.",
  "How much did I spend altogether in Food?",
  "Analyze my current savings rate percentage."
];

export default function AIAssistant({ transactions }: AIAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I am your AI Statement Wealth Copilot. Pick a prompt below or type any question about the statement items you have uploaded, and I'll analyze the ledger in real-time.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          transactions,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Server error occurred during advice compilation.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: data.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorMsg(err.message || 'Connecting to advisor failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Safe markdown text formatter for bullet points, bold tags without full heavy react-markdown
  const formatAdvisorText = (text: string) => {
    return text.split('\n').map((line, idx) => {
      let content = line;
      let isBullet = false;

      // Handle bullets
      if (content.trim().startsWith('- ') || content.trim().startsWith('* ')) {
        isBullet = true;
        content = content.replace(/^[\s\-\*]+/, '');
      }

      // Handle bolding e.g. **text** -> strong
      const parts = content.split(/\*\*([^\*]+)\*\*/g);
      const renderedLine = parts.map((part, pIdx) => {
        if (pIdx % 2 === 1) {
          return <strong key={pIdx} className="text-white font-bold">{part}</strong>;
        }
        return part;
      });

      if (isBullet) {
        return (
          <li key={idx} className="ml-4 list-disc text-slate-300 mt-1 pl-1 line-relaxed text-[11.5px]">
            {renderedLine}
          </li>
        );
      }

      return (
        <p key={idx} className={`text-[11.5px] leading-relaxed text-slate-300 ${line.trim() === '' ? 'h-2' : 'mt-1.5'}`}>
          {renderedLine}
        </p>
      );
    });
  };

  return (
    <div className="rounded-2xl glass-panel p-6 flex flex-col h-[520px]" id="advisor-chat-container">
      
      {/* COPTILOT HEADER */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-indigo-500/10 border border-white/10 flex items-center justify-center text-indigo-400">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white tracking-tight">AI Financial Wealth Copilot</h3>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
              Online Portfolio Advisor
            </span>
          </div>
        </div>
      </div>

      {/* CHAT BUBBLES */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin">
        {messages.map((m) => (
          <div 
            key={m.id} 
            className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
          >
            {/* AVATAR */}
            <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
              m.role === 'user' 
                ? 'bg-white/10 text-slate-200 border border-white/5' 
                : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/20'
            }`}>
              {m.role === 'user' ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            </div>

            {/* MESSAGE CONTENT */}
            <div className={`rounded-xl px-4 py-3 border ${
              m.role === 'user'
                ? 'bg-white/5 border-white/10 text-slate-100 rounded-tr-none'
                : 'bg-black/40 border-white/10 text-slate-300 rounded-tl-none shadow-md'
            }`}>
              <div className="text-xs">
                {m.role === 'assistant' ? formatAdvisorText(m.content) : m.content}
              </div>
              <span className="block text-[8px] text-slate-500 text-right mt-1.5 font-mono">
                {m.timestamp}
              </span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="h-8 w-8 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 flex items-center justify-center shrink-0">
              <Sparkles className="h-4 w-4 animate-spin-slow" />
            </div>
            <div className="rounded-xl px-4 py-3 bg-black/40 border border-white/10 text-slate-400 italic text-xs rounded-tl-none">
              <div className="flex items-center gap-1.5">
                <span className="dot animate-bounce w-1.5 h-1.5 bg-indigo-500 rounded-full" style={{ animationDelay: '0ms' }} />
                <span className="dot animate-bounce w-1.5 h-1.5 bg-indigo-500 rounded-full" style={{ animationDelay: '150ms' }} />
                <span className="dot animate-bounce w-1.5 h-1.5 bg-indigo-500 rounded-full" style={{ animationDelay: '300ms' }} />
                <span className="ml-1 text-[10px] text-slate-500 font-mono font-medium">Formulating query responses...</span>
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="flex gap-2 bg-rose-500/10 border border-rose-500/25 rounded-xl p-3 text-[10px] text-rose-400 font-mono items-center">
            <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* QUICK SUGGESTIONS PILLS */}
      {messages.length < 4 && !isLoading && (
        <div className="py-2 flex flex-wrap gap-1.5 border-t border-white/10">
          {QUICK_PROMPTS.map((q, idx) => (
            <button
              key={idx}
              onClick={() => sendMessage(q)}
              className="text-[10px] bg-white/5 text-slate-350 hover:text-indigo-300 hover:bg-white/10 border border-white/10 rounded-full px-2.5 py-1 tracking-tight transition text-left"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* CHAT INPUT AREA */}
      <div className="pt-2 border-t border-white/10 flex gap-2">
        <input
          type="text"
          className="flex-1 bg-black/25 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-white/20 outline-none transition"
          placeholder="Ask wealth advisor: 'Compare Wholefoods to Safeway'"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') sendMessage(inputText);
          }}
          disabled={isLoading}
        />
        <button
          onClick={() => sendMessage(inputText)}
          disabled={isLoading || !inputText.trim()}
          className={`h-9 w-9 rounded-xl flex items-center justify-center transition shrink-0 ${
            isLoading || !inputText.trim()
              ? 'bg-white/5 text-slate-600 border border-white/5'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 border border-indigo-500'
          }`}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>

    </div>
  );
}
