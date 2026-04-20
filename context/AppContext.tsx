'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AnalysisResult, HistoryEntry } from '@/types';

interface AppContextType {
  currentResults: AnalysisResult | null;
  setCurrentResults: (r: AnalysisResult | null) => void;
  currentInput: string;
  setCurrentInput: (s: string) => void;
  inputSource: 'text' | 'csv' | 'whatsapp';
  setInputSource: (s: 'text' | 'csv' | 'whatsapp') => void;
  history: HistoryEntry[];
  addToHistory: (entry: HistoryEntry) => void;
  clearHistory: () => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (b: boolean) => void;
  businessName: string;
  setBusinessName: (s: string) => void;
  checkedActions: boolean[];
  setCheckedActions: (c: boolean[]) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentResults, setCurrentResults] = useState<AnalysisResult | null>(null);
  const [currentInput, setCurrentInput] = useState('');
  const [inputSource, setInputSource] = useState<'text' | 'csv' | 'whatsapp'>('text');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [businessName, setBusinessName] = useState('My Business');
  const [checkedActions, setCheckedActions] = useState<boolean[]>([false, false, false]);

  useEffect(() => {
    try {
      const h = localStorage.getItem('copilot_history');
      if (h) setHistory(JSON.parse(h));
      const bn = localStorage.getItem('copilot_business_name');
      if (bn) setBusinessName(bn);
    } catch {}
  }, []);

  const handleSetBusinessName = (name: string) => {
    setBusinessName(name);
    localStorage.setItem('copilot_business_name', name);
  };

  function addToHistory(entry: HistoryEntry) {
    setHistory(prev => {
      const updated = [entry, ...prev].slice(0, 30);
      try { localStorage.setItem('copilot_history', JSON.stringify(updated)); } catch {}
      return updated;
    });
  }

  function clearHistory() {
    setHistory([]);
    try { localStorage.removeItem('copilot_history'); } catch {}
  }

  return (
    <AppContext.Provider value={{
      currentResults, setCurrentResults,
      currentInput, setCurrentInput,
      inputSource, setInputSource,
      history, addToHistory, clearHistory,
      isAnalyzing, setIsAnalyzing,
      businessName, setBusinessName: handleSetBusinessName,
      checkedActions, setCheckedActions,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
