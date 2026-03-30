'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { CleanType, ProcessingStats, SizeRangeUsResult, SizeRangeResult } from '@/types';

const HISTORY_KEY = 'fast_cleaner_history';
const MAX_ENTRIES = 50;

export interface HistoryEntry {
  id: string;
  file_name: string;
  file_size?: number;
  clean_type: CleanType;
  processed_at: string;
  stats: ProcessingStats;
  missing_columns: string[];
  // Full results stored for re-download (may be absent if storage was full)
  results_us?: SizeRangeUsResult[];
  results_range?: SizeRangeResult[];
}

interface HistoryContextValue {
  entries: HistoryEntry[];
  addEntry: (entry: HistoryEntry) => void;
  removeEntry: (id: string) => void;
  clearHistory: () => void;
  totalProcessed: number;
}

const HistoryContext = createContext<HistoryContextValue | null>(null);

function loadFromStorage(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function saveToStorage(entries: HistoryEntry[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  } catch {
    // Storage full: retry without results payload
    try {
      const stripped = entries.map(({ results_us, results_range, ...rest }) => rest);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(stripped));
    } catch {
      // Give up silently
    }
  }
}

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setEntries(loadFromStorage());
  }, []);

  const addEntry = useCallback((entry: HistoryEntry) => {
    setEntries((prev) => {
      const next = [entry, ...prev].slice(0, MAX_ENTRIES);
      saveToStorage(next);
      return next;
    });
  }, []);

  const removeEntry = useCallback((id: string) => {
    setEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveToStorage(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setEntries([]);
    localStorage.removeItem(HISTORY_KEY);
  }, []);

  const totalProcessed = entries.reduce((sum, e) => sum + e.stats.total, 0);

  return (
    <HistoryContext.Provider value={{ entries, addEntry, removeEntry, clearHistory, totalProcessed }}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error('useHistory must be used inside HistoryProvider');
  return ctx;
}
