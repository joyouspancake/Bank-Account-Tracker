/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Sparkles, UploadCloud, Copy, FileText, Check, FileCheck } from 'lucide-react';
import { STATEMENT_SAMPLES } from '../data/samples';

interface StatementUploadProps {
  onParseStatement: (rawText: string) => void;
  isLoading: boolean;
  onLoadSample: (sampleId: string) => void;
  errorMsg: string | null;
}

export default function StatementUpload({ 
  onParseStatement, 
  isLoading, 
  onLoadSample, 
  errorMsg 
}: StatementUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target && typeof event.target.result === 'string') {
        setPasteText(event.target.result);
      }
    };
    reader.readAsText(file);
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const executeParse = () => {
    if (pasteText.trim().length === 0) return;
    onParseStatement(pasteText);
  };

  const clickSample = (id: string) => {
    setSelectedSampleId(id);
    onLoadSample(id);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="upload-statement-section">
      
      {/* LEFT: DROPZONE & SAMPLE LAUNCHERS */}
      <div className="lg:col-span-6 flex flex-col justify-between gap-4">
        <div className="glass-panel p-6 rounded-2xl flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Import Statement</h3>
            <p className="text-xs text-slate-400 mt-1">
              Select or drop your bank statement exports (.txt or .csv files) or launch an authentic sample statement.
            </p>
          </div>

          {/* DRAG AND DROP ZONE */}
          <div
            id="drag-and-drop-container"
            className={`mt-4 border-2 border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center cursor-pointer transition-all h-[180px] ${
              dragActive 
                ? 'border-indigo-500 bg-indigo-500/10' 
                : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
            }`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={onButtonClick}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              accept=".txt,.csv,.json"
              onChange={handleFileChange}
            />
            <UploadCloud className="h-10 w-10 text-slate-400 group-hover:text-slate-300 mb-2 transition" />
            <p className="text-xs text-slate-300 font-medium">
              Drag file here, or <span className="text-indigo-400 underline hover:text-indigo-300">browse folders</span>
            </p>
            <p className="text-[10px] text-slate-500 mt-1 font-mono">Conforms to TXT, CSV transcripts</p>
          </div>

          {/* SPECIFIC MOCK LAUNCHERS */}
          <div className="mt-6">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-2">
              Onboarding: Preseeded Bank Statements
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {STATEMENT_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => clickSample(s.id)}
                  type="button"
                  className={`text-left text-xs p-3 rounded-lg border transition ${
                    selectedSampleId === s.id
                      ? 'bg-indigo-500/15 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.15)]'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    <FileText className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">{s.bankName}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 truncate">
                    {s.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: PASTE CHUNKS & ANALYZE */}
      <div className="lg:col-span-6 flex flex-col">
        <div className="glass-panel p-6 rounded-2xl flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              Copy-Paste Transcript Console
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Manually paste unstructured bank statement tables, mobile app transaction lists, or CSV feeds directly.
            </p>
          </div>

          <div className="mt-4 flex-1 flex flex-col">
            <textarea
              className="w-full flex-1 min-h-[160px] bg-black/25 border border-white/10 rounded-xl p-4 text-xs font-mono text-slate-300 placeholder-slate-600 focus:outline-none focus:border-white/20 focus:ring-1 focus:ring-indigo-500/35 resize-none"
              placeholder={`Example paste form:
01/15/2026   STARBUCKS COFFEE CA     -$14.50
01/18/2026   DIRECT DEP PAY / Employer +$4,200.00
01/20/2026   CONEDISON GAS UTILITY   -$112.90`}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
            />
          </div>

          {errorMsg && (
            <div className="mt-4 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-lg leading-relaxed">
              <strong>Error Processing:</strong> {errorMsg}
            </div>
          )}

          <div className="mt-4 flex justify-between items-center gap-4">
            <p className="text-[10px] text-slate-500 italic max-w-[280px]">
              *Real-time expense classification, merchant naming, and date-parsing is powered securely by Gemini.
            </p>
            <button
              onClick={executeParse}
              disabled={isLoading || pasteText.trim().length === 0}
              className={`text-xs py-2.5 px-6 rounded-lg font-bold transition flex items-center gap-2 shrink-0 ${
                isLoading || pasteText.trim().length === 0
                  ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/5'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 border border-indigo-500'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="h-3 w-3 animate-spin border-2 border-slate-400 border-t-white rounded-full" />
                  Running AI classification...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Execute AI Categorization
                </>
              )}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
