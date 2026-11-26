'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from './AppContext';
import { useAuth } from './AuthContext';
import {
  getStoredConversations,
  deleteStoredConversation,
  deleteMultipleStoredConversations,
  clearAllStoredConversations,
  findStoredConversation,
  setActiveConversationId,
  clearActiveConversationSession,
  type StoredConversation,
} from '@/lib/conversations';
import type { SavedUserQuery } from '@/lib/userDb';
import {
  History,
  X,
  Laptop,
  Cloud,
  CheckSquare,
  Square,
  Trash2,
  ShieldAlert,
  Clock,
  Plus,
  Loader2,
  MessageSquare,
  LogIn,
} from 'lucide-react';

export function ConversationHistoryDrawer() {
  const {
    lang,
    t,
    isHistoryOpen,
    historyTab,
    setHistoryTab,
    closeHistoryDrawer,
    refreshLocalHistoryCount,
  } = useApp();
  const { user, getIdToken, openAuthModal } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [localItems, setLocalItems] = useState<StoredConversation[]>([]);
  const [cloudItems, setCloudItems] = useState<SavedUserQuery[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmPurge, setConfirmPurge] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadLocal = useCallback(() => {
    setLocalItems(getStoredConversations());
  }, []);

  const loadCloud = useCallback(async () => {
    if (!user) {
      setCloudItems([]);
      return;
    }
    setCloudLoading(true);
    setCloudError(null);
    try {
      const token = await getIdToken();
      if (!token) {
        setCloudItems([]);
        return;
      }
      const res = await fetch('/api/user/history', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCloudItems(Array.isArray(data.history) ? data.history : []);
      } else {
        setCloudError(t('ক্লাউড ইতিহাস লোড করা যায়নি।', 'Unable to load cloud history.'));
      }
    } catch {
      setCloudError(t('নেটওয়ার্ক ত্রুটি: ক্লাউড ইতিহাস পাওয়া যায়নি।', 'Network error loading cloud history.'));
    } finally {
      setCloudLoading(false);
    }
  }, [user, getIdToken, t]);

  // Refresh data whenever drawer opens
  useEffect(() => {
    if (!isHistoryOpen) {
      setSelectMode(false);
      setSelectedIds([]);
      setConfirmPurge(false);
      return;
    }
    loadLocal();
    if (user) {
      loadCloud();
    }
  }, [isHistoryOpen, user, loadLocal, loadCloud]);

  // Escape key & scroll lock
  useEffect(() => {
    if (!isHistoryOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeHistoryDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isHistoryOpen, closeHistoryDrawer]);

  // Reset selection when switching tabs
  const handleTabChange = (tab: 'local' | 'cloud') => {
    setHistoryTab(tab);
    setSelectMode(false);
    setSelectedIds([]);
    setConfirmPurge(false);
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSingleLocal = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteStoredConversation(id);
    setLocalItems((prev) => prev.filter((c) => c.id !== id));
    setSelectedIds((prev) => prev.filter((sid) => sid !== id));
    refreshLocalHistoryCount();
  };

  const handleDeleteSingleCloud = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!user) return;
    setDeleting(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch(`/api/user/history?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setCloudItems((prev) => prev.filter((item) => item.id !== id));
        setSelectedIds((prev) => prev.filter((sid) => sid !== id));
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    setDeleting(true);
    try {
      if (historyTab === 'local') {
        deleteMultipleStoredConversations(selectedIds);
        setLocalItems((prev) => prev.filter((c) => !selectedIds.includes(c.id)));
        refreshLocalHistoryCount();
      } else if (user) {
        const token = await getIdToken();
        if (token) {
          await Promise.allSettled(
            selectedIds.map((id) =>
              fetch(`/api/user/history?id=${encodeURIComponent(id)}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
              })
            )
          );
          setCloudItems((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
        }
      }
      setSelectedIds([]);
      setSelectMode(false);
    } finally {
      setDeleting(false);
    }
  };

  const handlePurgeAll = async () => {
    if (!confirmPurge) {
      setConfirmPurge(true);
      return;
    }
    setDeleting(true);
    try {
      if (historyTab === 'local') {
        clearAllStoredConversations();
        setLocalItems([]);
        refreshLocalHistoryCount();
      } else if (user) {
        const token = await getIdToken();
        if (token) {
          const res = await fetch('/api/user/history', {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            setCloudItems([]);
          }
        }
      }
      setSelectedIds([]);
      setSelectMode(false);
      setConfirmPurge(false);
    } finally {
      setDeleting(false);
    }
  };

  const openLocalConversation = (conv: StoredConversation) => {
    if (selectMode) {
      toggleSelectId(conv.id);
      return;
    }
    setActiveConversationId(conv.id);
    closeHistoryDrawer();
    if (pathname === '/ask') {
      window.dispatchEvent(
        new CustomEvent('mylaws:load-conversation', {
          detail: { conversationId: conv.id },
        })
      );
    } else {
      router.push(`/ask?id=${encodeURIComponent(conv.id)}`);
    }
  };

  const openCloudInquiry = (item: SavedUserQuery) => {
    if (selectMode) {
      toggleSelectId(item.id);
      return;
    }
    closeHistoryDrawer();
    const cached = findStoredConversation(item.id, item.question);
    if (cached && cached.turns && cached.turns.length > 0) {
      setActiveConversationId(cached.id);
      if (pathname === '/ask') {
        window.dispatchEvent(
          new CustomEvent('mylaws:load-conversation', {
            detail: { conversationId: cached.id },
          })
        );
      } else {
        router.push(`/ask?id=${encodeURIComponent(cached.id)}`);
      }
      return;
    }

    if (pathname === '/ask') {
      window.dispatchEvent(
        new CustomEvent('mylaws:run-prompt', {
          detail: { prompt: item.question },
        })
      );
    } else {
      router.push(`/ask?prompt=${encodeURIComponent(item.question)}`);
    }
  };

  const handleStartNew = () => {
    closeHistoryDrawer();
    clearActiveConversationSession();
    try {
      sessionStorage.removeItem('mylaws_pending_draft');
    } catch {}
    if (pathname === '/ask') {
      window.dispatchEvent(new CustomEvent('mylaws:new-conversation'));
    } else {
      router.push('/ask?new=1');
    }
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  if (!mounted || !isHistoryOpen) return null;

  const activeListLength = historyTab === 'local' ? localItems.length : cloudItems.length;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/50 backdrop-blur-xs transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeHistoryDrawer();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t('কথোপকথনের ইতিহাস', 'Conversation History')}
    >
      <div
        className="h-full w-full max-w-md bg-surface-light border-l border-border-light shadow-2xl flex flex-col animate-in slide-in-from-right duration-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-5 pt-5 pb-4 border-b border-border-light/80 bg-bg-light/50 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl border border-border-light bg-surface-cardLight flex items-center justify-center text-primary-light shadow-2xs shrink-0">
                <History className="h-4.5 w-4.5 text-accent-light" />
              </div>
              <div>
                <h2 className="font-cinzel text-sm font-bold tracking-wider text-primary-light uppercase">
                  {t('কথোপকথনের ইতিহাস', 'CONVERSATION HISTORY')}
                </h2>
                <p className="text-[11px] text-secondary-light font-hind">
                  {t('স্থানীয় ও ক্লাউডে সংরক্ষিত প্রশ্ন পরিচালনা করুন', 'Manage locally & cloud saved inquiries')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeHistoryDrawer}
              className="rounded-lg p-1.5 text-secondary-light hover:bg-border-light/40 hover:text-primary-light transition-colors cursor-pointer"
              aria-label={t('বন্ধ করুন', 'Close')}
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Two-Tab Switcher: Locally Saved vs Cloud Sync */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleTabChange('local')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                historyTab === 'local'
                  ? 'border-accent-light bg-surface-cardLight text-primary-light shadow-xs'
                  : 'border-border-light/80 bg-surface-light/60 text-secondary-light hover:border-accent-light/40'
              }`}
            >
              <Laptop className={`h-3.5 w-3.5 ${historyTab === 'local' ? 'text-accent-light' : 'text-secondary-light'}`} />
              <span className="font-hind">{t('লোকাল সেভ', 'Locally Saved')}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-border-light/60 text-[10px] font-bold font-mono text-primary-light">
                {localItems.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('cloud')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                historyTab === 'cloud'
                  ? 'border-accent-light bg-surface-cardLight text-primary-light shadow-xs'
                  : 'border-border-light/80 bg-surface-light/60 text-secondary-light hover:border-accent-light/40'
              }`}
            >
              <Cloud className={`h-3.5 w-3.5 ${historyTab === 'cloud' ? 'text-accent-light' : 'text-secondary-light'}`} />
              <span className="font-hind">{t('ক্লাউড সিঙ্ক', 'Cloud Sync')}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-border-light/60 text-[10px] font-bold font-mono text-primary-light">
                {cloudItems.length}
              </span>
            </button>
          </div>

          {/* Action Bar: Select & Delete | Purge All */}
          {activeListLength > 0 && (
            <div className="flex items-center justify-between pt-0.5 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectMode((prev) => !prev);
                    setSelectedIds([]);
                    setConfirmPurge(false);
                  }}
                  className={`inline-flex items-center gap-1.5 font-hind font-semibold transition-colors cursor-pointer ${
                    selectMode ? 'text-accent-light' : 'text-secondary-light hover:text-primary-light'
                  }`}
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  <span>{selectMode ? t('বাতিল করুন', 'Cancel Select') : t('সিলেক্ট ও ডিলিট', 'Select & Delete')}</span>
                </button>

                {selectMode && selectedIds.length > 0 && (
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDeleteSelected}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>{t(`মুছুন (${selectedIds.length})`, `Delete (${selectedIds.length})`)}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={deleting}
                onClick={handlePurgeAll}
                className={`inline-flex items-center gap-1.5 font-hind font-semibold transition-colors cursor-pointer ${
                  confirmPurge
                    ? 'px-2 py-0.5 rounded-md bg-red-600 text-white text-[11px]'
                    : 'text-red-600 hover:text-red-700'
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>
                  {confirmPurge
                    ? t('নিশ্চিত সব মুছবেন?', 'Confirm Purge All?')
                    : t('সব মুছে ফেলুন', 'Purge All')}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Scrollable History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-bg-light/30">
          {historyTab === 'local' ? (
            localItems.length === 0 ? (
              <div className="py-14 text-center space-y-2.5 px-4">
                <MessageSquare className="h-8 w-8 text-secondary-light/40 mx-auto" />
                <p className="text-xs font-semibold text-primary-light font-hind">
                  {t('লোকাল কোনো কথোপকথন সংরক্ষিত নেই।', 'No locally saved conversations yet.')}
                </p>
                <p className="text-[11px] text-secondary-light font-hind">
                  {t('আইনি সহকারীতে প্রশ্ন করলে স্বয়ংক্রিয়ভাবে এখানে সংরক্ষিত হবে।', 'Inquiries asked in the Assistant are automatically saved here for instant access.')}
                </p>
              </div>
            ) : (
              localItems.map((conv) => {
                const isSelected = selectedIds.includes(conv.id);
                const lastAssistant = [...conv.turns].reverse().find((turn) => turn.role === 'assistant');
                const previewText = lastAssistant?.content || conv.turns[conv.turns.length - 1]?.content || '';
                return (
                  <div
                    key={conv.id}
                    onClick={() => openLocalConversation(conv)}
                    className={`rounded-xl border p-3.5 space-y-1.5 transition-all cursor-pointer bg-surface-cardLight hover:border-accent-light/60 shadow-2xs ${
                      isSelected ? 'border-accent-light ring-1 ring-accent-light/30' : 'border-border-light'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] text-secondary-light">
                      <div className="flex items-center gap-2 min-w-0">
                        {selectMode && (
                          <span className="text-accent-light shrink-0">
                            {isSelected ? <CheckSquare className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
                          </span>
                        )}
                        <span className="flex items-center gap-1 truncate">
                          <Clock className="h-3 w-3 text-accent-light shrink-0" />
                          <span>{formatTimestamp(conv.updatedAt)}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-1.5 py-0.5 rounded bg-bg-light border border-border-light/70 text-[9px] font-cinzel font-semibold text-secondary-light uppercase">
                          {conv.turns.length} {t('টি বার্তা', 'MSGS')}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteSingleLocal(e, conv.id)}
                          className="p-1 rounded-md text-secondary-light hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title={t('মুছে ফেলুন', 'Delete conversation')}
                          aria-label={t('কথোপকথন মুছুন', 'Delete conversation')}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs font-bold text-primary-light line-clamp-2 font-hind leading-snug">
                      {conv.title}
                    </p>
                    {previewText && previewText !== conv.title && (
                      <p className="text-[11px] text-secondary-light line-clamp-1 font-hind">
                        {previewText}
                      </p>
                    )}
                  </div>
                );
              })
            )
          ) : !user ? (
            <div className="py-14 text-center space-y-3 px-4">
              <Cloud className="h-8 w-8 text-accent-light/50 mx-auto" />
              <p className="text-xs font-semibold text-primary-light font-hind">
                {t('ক্লাউড সিঙ্ক দেখতে সাইন ইন করুন', 'Sign in to view Cloud Sync history')}
              </p>
              <button
                type="button"
                onClick={() => {
                  closeHistoryDrawer();
                  openAuthModal('login', t('ক্লাউড ইতিহাস দেখতে সাইন ইন করুন।', 'Sign in to sync and view your cloud history.'));
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent-light text-white text-xs font-bold cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{t('সাইন ইন করুন', 'Sign In')}</span>
              </button>
            </div>
          ) : cloudLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-secondary-light text-xs gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-accent-light" />
              <span className="font-hind">{t('ক্লাউড তথ্য লোড হচ্ছে...', 'Loading cloud history...')}</span>
            </div>
          ) : cloudError ? (
            <div className="py-10 text-center space-y-2 px-4">
              <p className="text-xs text-red-600 font-hind">{cloudError}</p>
              <button
                type="button"
                onClick={loadCloud}
                className="text-xs font-semibold text-accent-light underline cursor-pointer"
              >
                {t('আবার চেষ্টা করুন', 'Retry')}
              </button>
            </div>
          ) : cloudItems.length === 0 ? (
            <div className="py-14 text-center space-y-2 px-4">
              <Cloud className="h-8 w-8 text-secondary-light/40 mx-auto" />
              <p className="text-xs text-secondary-light font-hind">
                {t('ক্লাউড ডাটাবেসে এখনো কোনো প্রশ্ন সংরক্ষিত নেই।', 'No queries synced in cloud yet.')}
              </p>
            </div>
          ) : (
            cloudItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => openCloudInquiry(item)}
                  className={`rounded-xl border p-3.5 space-y-1.5 transition-all cursor-pointer bg-surface-cardLight hover:border-accent-light/60 shadow-2xs ${
                    isSelected ? 'border-accent-light ring-1 ring-accent-light/30' : 'border-border-light'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] text-secondary-light">
                    <div className="flex items-center gap-2 min-w-0">
                      {selectMode && (
                        <span className="text-accent-light shrink-0">
                          {isSelected ? <CheckSquare className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
                        </span>
                      )}
                      <span className="flex items-center gap-1 truncate">
                        <Clock className="h-3 w-3 text-accent-light shrink-0" />
                        <span>{formatTimestamp(item.createdAt)}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="uppercase text-[9px] px-1.5 py-0.5 rounded bg-bg-light border border-border-light/80 text-secondary-light font-cinzel font-semibold">
                        {item.engineProvenance}
                      </span>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={(e) => handleDeleteSingleCloud(e, item.id)}
                        className="p-1 rounded-md text-secondary-light hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title={t('মুছে ফেলুন', 'Delete inquiry')}
                        aria-label={t('প্রশ্ন মুছুন', 'Delete inquiry')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-primary-light line-clamp-2 font-hind leading-snug">
                    {item.question}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-3.5 border-t border-border-light bg-surface-light flex items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={handleStartNew}
            className="inline-flex items-center gap-1.5 font-hind font-bold text-primary-light hover:text-accent-light transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t('নতুন কথোপকথন শুরু করুন', 'Start New Conversation')}</span>
          </button>

          <span className="text-[11px] text-secondary-light font-hind">
            {historyTab === 'local'
              ? t(`${localItems.length}টি লোকাল সেভ`, `${localItems.length} saved locally`)
              : t(`${cloudItems.length}টি ক্লাউড সিঙ্ক`, `${cloudItems.length} synced in cloud`)}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
