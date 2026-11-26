'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Lang } from '@/data/legal';
import { getStoredConversations } from '@/lib/conversations';

export type HistoryDrawerTab = 'local' | 'cloud';

interface AppContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: 'light';
  toggleTheme: () => void;
  t: (bn: string, en: string) => string;
  isHistoryOpen: boolean;
  historyTab: HistoryDrawerTab;
  setHistoryTab: (tab: HistoryDrawerTab) => void;
  openHistoryDrawer: (tab?: HistoryDrawerTab) => void;
  closeHistoryDrawer: () => void;
  localHistoryCount: number;
  refreshLocalHistoryCount: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [mounted, setMounted] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyTab, setHistoryTab] = useState<HistoryDrawerTab>('local');
  const [localHistoryCount, setLocalHistoryCount] = useState(0);

  const refreshLocalHistoryCount = useCallback(() => {
    setLocalHistoryCount(getStoredConversations().length);
  }, []);

  useEffect(() => {
    // Exclusively light mode: remove any dark class and clear legacy theme preference
    try {
      localStorage.removeItem('mylaws_theme');
      document.documentElement.classList.remove('dark');
    } catch {}

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const paramLang = urlParams.get('lang');
      if (paramLang === 'bn' || paramLang === 'en') {
        setLangState(paramLang);
        localStorage.setItem('mylaws_lang_v2', paramLang);
        localStorage.setItem('mylaws_lang', paramLang);
      } else {
        const savedLang = localStorage.getItem('mylaws_lang_v2') as Lang;
        if (savedLang && (savedLang === 'bn' || savedLang === 'en')) {
          setLangState(savedLang);
        } else {
          setLangState('en');
        }
      }
    } catch {
      // In private browsing or restricted environments, keep in-memory defaults
    }

    refreshLocalHistoryCount();
    setMounted(true);

    const handleConversationsUpdated = () => refreshLocalHistoryCount();
    window.addEventListener('mylaws:conversations-updated', handleConversationsUpdated);
    window.addEventListener('storage', handleConversationsUpdated);
    return () => {
      window.removeEventListener('mylaws:conversations-updated', handleConversationsUpdated);
      window.removeEventListener('storage', handleConversationsUpdated);
    };
  }, [refreshLocalHistoryCount]);

  const setLang = (newLang: Lang) => {
    setLangState(newLang);
    try {
      localStorage.setItem('mylaws_lang_v2', newLang);
      localStorage.setItem('mylaws_lang', newLang);
    } catch {}
  };

  // Locked to light mode: no-op toggle preserved for interface stability
  const toggleTheme = () => {
    document.documentElement.classList.remove('dark');
  };

  const openHistoryDrawer = useCallback((tab?: HistoryDrawerTab) => {
    if (tab) setHistoryTab(tab);
    refreshLocalHistoryCount();
    setIsHistoryOpen(true);
  }, [refreshLocalHistoryCount]);

  const closeHistoryDrawer = useCallback(() => {
    setIsHistoryOpen(false);
  }, []);

  const t = (bnText: string, enText: string) => (lang === 'bn' ? bnText : enText);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        theme: 'light',
        toggleTheme,
        t,
        isHistoryOpen,
        historyTab,
        setHistoryTab,
        openHistoryDrawer,
        closeHistoryDrawer,
        localHistoryCount,
        refreshLocalHistoryCount,
      }}
    >
      <div className={mounted ? '' : 'invisible'}>{children}</div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
