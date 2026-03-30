'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { CleanType } from '@/types';

const ACCEPTED_KEY = 'fast_cleaner_accepted_values';

export interface AcceptedValue {
  id: string;
  original_value: string;
  clean_type: CleanType;
  detected_category?: string;
  sub_name?: string;
  accepted_at: string;
}

/** Stable key used to look-up accepted values */
export function makeAcceptedKey(original_value: string, clean_type: CleanType) {
  return `${clean_type}||${original_value}`;
}

interface AcceptedValuesContextValue {
  acceptedSet: Set<string>;          // fast lookup: makeAcceptedKey(...)
  acceptedList: AcceptedValue[];     // full list for management UI
  accept: (v: AcceptedValue) => void;
  unaccept: (id: string) => void;
  clearAll: () => void;
  isAccepted: (original_value: string, clean_type: CleanType) => boolean;
}

const AcceptedValuesContext = createContext<AcceptedValuesContextValue | null>(null);

function loadFromStorage(): AcceptedValue[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACCEPTED_KEY);
    return raw ? (JSON.parse(raw) as AcceptedValue[]) : [];
  } catch {
    return [];
  }
}

function saveToStorage(list: AcceptedValue[]) {
  try {
    localStorage.setItem(ACCEPTED_KEY, JSON.stringify(list));
  } catch { /* quota */ }
}

export function AcceptedValuesProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<AcceptedValue[]>([]);
  const [set_, setSet] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loaded = loadFromStorage();
    setList(loaded);
    setSet(new Set(loaded.map((v) => makeAcceptedKey(v.original_value, v.clean_type))));
  }, []);

  const accept = useCallback((v: AcceptedValue) => {
    setList((prev) => {
      // Avoid duplicate
      const key = makeAcceptedKey(v.original_value, v.clean_type);
      if (prev.some((p) => makeAcceptedKey(p.original_value, p.clean_type) === key)) return prev;
      const next = [v, ...prev];
      saveToStorage(next);
      return next;
    });
    setSet((prev) => {
      const next = new Set(prev);
      next.add(makeAcceptedKey(v.original_value, v.clean_type));
      return next;
    });
  }, []);

  const unaccept = useCallback((id: string) => {
    setList((prev) => {
      const removed = prev.find((v) => v.id === id);
      const next = prev.filter((v) => v.id !== id);
      saveToStorage(next);
      if (removed) {
        setSet((s) => {
          const ns = new Set(s);
          ns.delete(makeAcceptedKey(removed.original_value, removed.clean_type));
          return ns;
        });
      }
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setList([]);
    setSet(new Set());
    localStorage.removeItem(ACCEPTED_KEY);
  }, []);

  const isAccepted = useCallback(
    (original_value: string, clean_type: CleanType) =>
      set_.has(makeAcceptedKey(original_value, clean_type)),
    [set_]
  );

  return (
    <AcceptedValuesContext.Provider
      value={{ acceptedSet: set_, acceptedList: list, accept, unaccept, clearAll, isAccepted }}
    >
      {children}
    </AcceptedValuesContext.Provider>
  );
}

export function useAcceptedValues() {
  const ctx = useContext(AcceptedValuesContext);
  if (!ctx) throw new Error('useAcceptedValues must be used inside AcceptedValuesProvider');
  return ctx;
}
