'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export type PwaPlatform = 'android' | 'ios' | 'desktop';
export type SwStatus = 'checking' | 'ready' | 'unsupported' | 'error';

interface PwaContextType {
  canInstallPrompt: boolean;
  isInstalled: boolean;
  platform: PwaPlatform;
  swStatus: SwStatus;
  offlinePackCached: boolean;
  cachingPack: boolean;
  installOutcome: 'accepted' | 'dismissed' | null;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  cacheOfflinePack: () => Promise<boolean>;
}

const PwaContext = createContext<PwaContextType | undefined>(undefined);

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [platform, setPlatform] = useState<PwaPlatform>('desktop');
  const [swStatus, setSwStatus] = useState<SwStatus>('checking');
  const [offlinePackCached, setOfflinePackCached] = useState(false);
  const [cachingPack, setCachingPack] = useState(false);
  const [installOutcome, setInstallOutcome] = useState<'accepted' | 'dismissed' | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Detect platform for tailored install guidance
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      setPlatform('ios');
    } else if (/android/.test(ua)) {
      setPlatform('android');
    } else {
      setPlatform('desktop');
    }

    // Detect if already running in standalone installed Web App / WebAPK mode
    const displayQueries = [
      '(display-mode: standalone)',
      '(display-mode: fullscreen)',
      '(display-mode: minimal-ui)',
      '(display-mode: window-controls-overlay)',
    ];
    const checkStandalone = () => {
      const mediaMatch = displayQueries.some((q) => window.matchMedia(q).matches);
      const iosStandalone =
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      const twaAndroid =
        typeof document !== 'undefined' && document.referrer.startsWith('android-app://');
      setIsInstalled(mediaMatch || iosStandalone || twaAndroid);
    };
    checkStandalone();

    const mqls = displayQueries.map((q) => window.matchMedia(q));
    mqls.forEach((mql) => mql.addEventListener?.('change', checkStandalone));

    // Check if offline corpus pack is already cached
    if ('caches' in window) {
      caches
        .match('/packs/mylaws_corpus_latest.json')
        .then((match) => {
          if (match) setOfflinePackCached(true);
        })
        .catch(() => {});
    }

    // Register Service Worker for installability & offline beta pack caching
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          if (reg.active || reg.installing || reg.waiting) {
            setSwStatus('ready');
          }
        })
        .catch(() => {
          setSwStatus('error');
        });

      const handleSwMessage = (event: MessageEvent) => {
        if (event.data?.type === 'OFFLINE_PACK_CACHED') {
          setOfflinePackCached(true);
          setCachingPack(false);
        }
      };
      navigator.serviceWorker.addEventListener('message', handleSwMessage);

      const handleBeforeInstallPrompt = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e as BeforeInstallPromptEvent);
      };

      const handleAppInstalled = () => {
        setIsInstalled(true);
        setDeferredPrompt(null);
        setInstallOutcome('accepted');
      };

      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.addEventListener('appinstalled', handleAppInstalled);

      return () => {
        mqls.forEach((mql) => mql.removeEventListener?.('change', checkStandalone));
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
        window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.removeEventListener('appinstalled', handleAppInstalled);
      };
    } else {
      setSwStatus('unsupported');
      return () => {
        mqls.forEach((mql) => mql.removeEventListener?.('change', checkStandalone));
      };
    }
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) {
      return 'unavailable';
    }
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setInstallOutcome(outcome);
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
      return outcome;
    } catch {
      return 'unavailable';
    }
  }, [deferredPrompt]);

  const cacheOfflinePack = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('caches' in window)) return false;
    setCachingPack(true);
    try {
      const cache = await caches.open('mylaws-pwa-beta-v2');
      const urls = [
        '/ask',
        '/sources',
        '/drafts',
        '/lawyers',
        '/download',
        '/packs/mylaws_corpus_latest.json',
      ];
      await Promise.allSettled(
        urls.map((u) =>
          fetch(u, { cache: 'no-cache' })
            .then((res) => {
              if (res && res.ok) return cache.put(u, res);
            })
            .catch(() => {})
        )
      );
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'CACHE_OFFLINE_PACK' });
      }
      setOfflinePackCached(true);
      return true;
    } catch {
      return false;
    } finally {
      setCachingPack(false);
    }
  }, []);

  return (
    <PwaContext.Provider
      value={{
        canInstallPrompt: Boolean(deferredPrompt),
        isInstalled,
        platform,
        swStatus,
        offlinePackCached,
        cachingPack,
        installOutcome,
        promptInstall,
        cacheOfflinePack,
      }}
    >
      {children}
    </PwaContext.Provider>
  );
}

export function usePwa() {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error('usePwa must be used within a PwaProvider');
  }
  return ctx;
}
