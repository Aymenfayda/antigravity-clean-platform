'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { AppRulesConfig } from '@/types/rules';
import { DEFAULT_RULES_CONFIG, RULES_CONFIG_STORAGE_KEY } from '@/lib/rules/defaultConfig';

interface RulesConfigContextValue {
  config: AppRulesConfig;
  updateConfig: (next: AppRulesConfig) => void;
  resetToDefaults: () => void;
  isCustomized: boolean;
}

const RulesConfigContext = createContext<RulesConfigContextValue | null>(null);

function loadFromStorage(): AppRulesConfig {
  if (typeof window === 'undefined') return DEFAULT_RULES_CONFIG;
  try {
    const raw = localStorage.getItem(RULES_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_RULES_CONFIG;
    const parsed = JSON.parse(raw) as AppRulesConfig;
    // Merge with defaults to handle newly added rule fields
    return deepMerge(DEFAULT_RULES_CONFIG, parsed);
  } catch {
    return DEFAULT_RULES_CONFIG;
  }
}

/** Deep merge: defaults fill in missing keys from stored config */
function deepMerge<T extends object>(defaults: T, stored: Partial<T>): T {
  const result = { ...defaults };
  for (const key in stored) {
    const k = key as keyof T;
    if (
      stored[k] !== undefined &&
      typeof stored[k] === 'object' &&
      !Array.isArray(stored[k]) &&
      stored[k] !== null
    ) {
      result[k] = deepMerge(
        defaults[k] as object,
        stored[k] as object
      ) as T[keyof T];
    } else if (stored[k] !== undefined) {
      result[k] = stored[k] as T[keyof T];
    }
  }
  return result;
}

export function RulesConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AppRulesConfig>(DEFAULT_RULES_CONFIG);
  const [isCustomized, setIsCustomized] = useState(false);

  useEffect(() => {
    const loaded = loadFromStorage();
    setConfig(loaded);
    setIsCustomized(localStorage.getItem(RULES_CONFIG_STORAGE_KEY) !== null);
  }, []);

  const updateConfig = useCallback((next: AppRulesConfig) => {
    const updated: AppRulesConfig = {
      ...next,
      version: (next.version ?? 0) + 1,
      updated_at: new Date().toISOString(),
    };
    setConfig(updated);
    setIsCustomized(true);
    localStorage.setItem(RULES_CONFIG_STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const resetToDefaults = useCallback(() => {
    setConfig(DEFAULT_RULES_CONFIG);
    setIsCustomized(false);
    localStorage.removeItem(RULES_CONFIG_STORAGE_KEY);
  }, []);

  return (
    <RulesConfigContext.Provider value={{ config, updateConfig, resetToDefaults, isCustomized }}>
      {children}
    </RulesConfigContext.Provider>
  );
}

export function useRulesConfig() {
  const ctx = useContext(RulesConfigContext);
  if (!ctx) throw new Error('useRulesConfig must be used inside RulesConfigProvider');
  return ctx;
}
