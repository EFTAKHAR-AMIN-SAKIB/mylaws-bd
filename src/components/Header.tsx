'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from './AppContext';
import { useAuth } from './AuthContext';
import { usePwa } from './PwaContext';
import { BrandLogo } from './BrandLogo';
import {
  Menu,
  X,
  Globe,
  User as UserIcon,
  LogOut,
  Sparkles,
  ChevronDown,
  Plus,
  History,
  FileText,
  BookOpen,
  Smartphone,
  Home,
  Scale,
  ShieldCheck,
  Clock,
  ArrowRight,
} from 'lucide-react';

import type { SavedUserQuery } from '@/lib/userDb';

export function Header() {
  const { lang, setLang, t, openHistoryDrawer, localHistoryCount } = useApp();
  const { user, quota, openAuthModal, signOutUser, getIdToken, loading: authLoading } = useAuth();
  const { isInstalled } = usePwa();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [recentQueries, setRecentQueries] = useState<SavedUserQuery[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [mounted, setMounted] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close desktop user dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Prevent background scroll when mobile drawer or profile sheet is open
  useEffect(() => {
    if (mobileOpen || mobileProfileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen, mobileProfileOpen]);

  // Load user queries for slide-over drawer when drawer opens
  useEffect(() => {
    if ((mobileOpen || mobileProfileOpen) && user) {
      setLoadingHistory(true);
      getIdToken().then((token) => {
        if (!token) {
          setLoadingHistory(false);
          return;
        }
        fetch('/api/user/history', {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data?.history) {
              setRecentQueries(data.history.slice(0, 4));
            }
          })
          .catch(() => {})
          .finally(() => setLoadingHistory(false));
      });
    }
  }, [mobileOpen, mobileProfileOpen, user, getIdToken]);

  const navLinks = [
    ...(isInstalled ? [] : [{ href: '/', label: t('হোম', 'HOME'), icon: Home }]),
    { href: '/ask', label: t('সহকারী', 'ASSISTANT'), icon: Sparkles },
    { href: '/lawyers', label: t('আইনজীবী', 'LAWYERS'), icon: Scale },
    { href: '/drafts', label: t('খসড়া', 'DRAFTS'), icon: FileText },
    { href: '/sources', label: t('আইনি উৎস', 'SOURCES'), icon: BookOpen },
  ];

  const dailyLimit = quota?.dailyLimit || 30;
  const remainingQuota = quota ? quota.remaining : dailyLimit;
  const formattedRemaining = `${remainingQuota}`;
  const formattedDailyLimit = `${dailyLimit}`;
  const userDisplayName = user?.displayName || user?.email?.split('@')[0] || t('আইন সেবাপ্রার্থী', 'Citizen');

  const handleStartNewCase = () => {
    setMobileOpen(false);
    setMobileProfileOpen(false);
    try {
      sessionStorage.removeItem('mylaws_pending_draft');
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem('mylaws_active_conversation_id');
      }
    } catch {}
    if (pathname === '/ask') {
      window.location.href = '/ask?new=1';
    } else {
      router.push('/ask?new=1');
    }
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border-light/80 bg-bg-light/95 backdrop-blur-md transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-2.5 sm:px-6 lg:px-8">
        
        {/* Left Section: Mobile Menu Trigger + Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile Slide-Over Drawer Trigger (Positioned on left like ChatGPT / Claude) */}
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2 -ml-1 rounded-xl text-primary-light hover:bg-border-light/40 active-press transition-all"
            aria-label="Open Navigation Drawer"
          >
            <Menu className="h-6 w-6 text-primary-light" />
          </button>

          <BrandLogo />
        </div>

        {/* Center Nav Items (Desktop) */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-7 xl:gap-9" aria-label="Main Navigation">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap transition-colors relative py-1 ${
                  lang === 'bn'
                    ? 'font-hind font-semibold text-[13px] tracking-wide'
                    : 'font-cinzel text-xs tracking-[0.16em] uppercase'
                } ${
                  isActive
                    ? 'text-[#9A6F32] font-bold'
                    : 'text-[#6E665A] dark:text-[#A89F91] hover:text-[#231F1C] dark:hover:text-[#F1EDE1]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] bg-[#9A6F32]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Section: Desktop Controls */}
        <div className="hidden md:flex items-center gap-2.5 lg:gap-3 shrink-0">
          {/* 1. Language Switch */}
          <button
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            className="h-9 inline-flex items-center gap-1.5 px-3.5 text-xs rounded-xl border border-[#DDD5C5] bg-[#FAF8F2] text-[#231F1C] hover:border-[#9A6F32]/60 hover:bg-white transition-all shadow-[0_1px_2px_rgba(20,18,16,0.04)] cursor-pointer shrink-0 whitespace-nowrap"
            title={lang === 'bn' ? 'Switch to English' : 'বাংলা সংস্করণে যান'}
            aria-label={lang === 'bn' ? 'Switch to English' : 'Switch to Bangla'}
          >
            <Globe className="h-4 w-4 text-[#2C2825] shrink-0" />
            <span className={lang === 'bn' ? 'font-cinzel text-[11px] font-bold tracking-wider leading-none' : 'font-hind font-semibold text-xs leading-none'}>
              {lang === 'bn' ? 'ENGLISH' : 'বাংলা'}
            </span>
          </button>

          {/* 2. Signature Bracketed Action: — ASK MYLAWS — */}
          <Link
            href="/ask"
            className="header-ask-btn hidden lg:inline-flex shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className={`flex items-center gap-1.5 ${lang === 'bn' ? 'font-hind font-bold text-xs tracking-normal' : 'font-cinzel text-[11.5px] font-bold tracking-[0.13em]'}`}>
              <span>—</span>
              <span>{t('প্রশ্ন করুন', 'ASK MYLAWS')}</span>
              <span>—</span>
            </span>
          </Link>

          {/* 3. User Auth / Login Pill */}
          {!authLoading && (
            <>
              {user ? (
                <div className="flex items-center">
                  {/* User Profile Dropdown Pill (Desktop) */}
                  <div className="relative" ref={userMenuRef}>
                    <button
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      className="h-9 flex items-center gap-2 rounded-full border border-[#DDD5C5] bg-[#FAF8F2] pl-1.5 pr-3 text-xs text-[#1C1917] hover:border-[#9A6F32]/60 hover:bg-white transition-all cursor-pointer shadow-[0_1px_2px_rgba(20,18,16,0.04)] shrink-0"
                    >
                      {user.photoURL ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={user.photoURL}
                          alt={userDisplayName}
                          className="h-6 w-6 rounded-full object-cover shrink-0 ring-1 ring-black/10"
                        />
                      ) : (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111214] text-[10px] font-bold text-white uppercase shrink-0">
                          {userDisplayName.charAt(0)}
                        </div>
                      )}
                      <span className="font-bold text-[11.5px] uppercase tracking-[0.06em] font-cinzel text-[#1C1917] max-w-[115px] truncate">
                        {userDisplayName}
                      </span>
                      <span className="rounded-md bg-[#F9E7A8] px-2 py-0.5 text-[11px] font-bold font-mono text-[#8A5A12] leading-tight">
                        {formattedRemaining}/{formattedDailyLimit}
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 text-[#5A534A] shrink-0" />
                    </button>

                    {/* Desktop Dropdown Menu */}
                    {userDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-64 rounded-xl border border-border-light bg-surface-light p-3 shadow-xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                        <div className="border-b border-border-light pb-2.5 mb-2.5">
                          <p className="text-xs font-bold text-primary-light truncate">
                            {userDisplayName}
                          </p>
                          <p className="text-[11px] text-secondary-light truncate">
                            {user.email}
                          </p>
                          {/* Daily Quota Indicator */}
                          <div className="mt-2.5 rounded-lg border border-amber-600/20 bg-amber-500/10 p-2 text-xs">
                            <div className="flex items-center justify-between text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                              <span className="flex items-center gap-1">
                                <Sparkles className="h-3 w-3 text-amber-600" />
                                {t('দৈনিক এআই কোটা', 'Daily AI Quota')}
                              </span>
                              <span>{formattedRemaining} / {formattedDailyLimit} {t('বাকি', 'left')}</span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full rounded-full bg-amber-200/40 overflow-hidden">
                              <div
                                className="h-full bg-amber-600 transition-all"
                                style={{ width: `${Math.min(100, Math.max(0, (remainingQuota / dailyLimit) * 100))}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={() => {
                              setUserDropdownOpen(false);
                              openHistoryDrawer('local');
                            }}
                            className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs text-primary-light hover:bg-bg-light transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <History className="h-3.5 w-3.5 text-secondary-light" />
                              <span>{t('কথোপকথনের ইতিহাস', 'Conversation History')}</span>
                            </span>
                            <span className="rounded-full bg-border-light/70 px-2 py-0.5 text-[10px] font-bold font-mono text-primary-light">
                              {localHistoryCount}
                            </span>
                          </button>
                          <Link
                            href="/ask"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-primary-light hover:bg-bg-light transition-colors"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-accent-light" />
                            <span>{t('প্রশ্ন জিজ্ঞাসা করুন', 'Ask a Question')}</span>
                          </Link>
                          <button
                            onClick={async () => {
                              setUserDropdownOpen(false);
                              await signOutUser();
                            }}
                            className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            <span>{t('সাইন আউট', 'Sign Out')}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="h-9 inline-flex items-center gap-2 rounded-full border border-[#DDD5C5] bg-[#FAF8F2] pl-1.5 pr-4 text-xs text-[#1C1917] hover:border-[#9A6F32]/60 hover:bg-white transition-all shadow-[0_1px_2px_rgba(20,18,16,0.04)] shrink-0 whitespace-nowrap"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111214] text-white shrink-0">
                    <UserIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className={lang === 'bn' ? 'font-hind font-bold text-xs' : 'font-cinzel text-[11.5px] font-bold tracking-[0.1em]'}>
                    {t('লগইন', 'LOGIN')}
                  </span>
                </Link>
              )}
            </>
          )}
        </div>

        {/* Mobile Right Controls: Language + Profile */}
        <div className="flex md:hidden items-center gap-2">
          {/* Mobile Language Switcher */}
          <button
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            className={`h-8 flex items-center gap-1.5 px-2.5 text-xs rounded-xl border border-[#DDD5C5] bg-[#FAF8F2] text-[#231F1C] hover:border-[#9A6F32]/60 active-press transition-all shadow-[0_1px_2px_rgba(20,18,16,0.04)] ${
              lang === 'bn' ? 'font-cinzel font-bold text-[10.5px] tracking-wider' : 'font-hind font-semibold'
            }`}
            title={lang === 'bn' ? 'Switch to English' : 'বাংলা সংস্করণে পরিবর্তন করুন'}
            aria-label={lang === 'bn' ? 'Switch to English' : 'Switch to Bangla'}
          >
            <Globe className="h-3.5 w-3.5 text-[#2C2825] shrink-0" />
            <span>{lang === 'bn' ? 'ENGLISH' : 'বাংলা'}</span>
          </button>

          {/* User Profile Avatar Trigger (Opens Dedicated Mobile Profile Sheet) */}
          {authLoading ? (
            <div className="h-8 w-8 rounded-full bg-border-light/60 animate-pulse" aria-hidden="true" />
          ) : user ? (
            <button
              onClick={() => setMobileProfileOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111214] text-xs font-bold text-white shadow-xs active-press cursor-pointer ring-1 ring-[#DDD5C5]"
              title={t('প্রোফাইল ও কোটা দেখুন', 'View Profile & Quota')}
              aria-label="Open Citizen Profile"
            >
              {user.photoURL ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.photoURL}
                  alt={userDisplayName}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                userDisplayName.charAt(0).toUpperCase()
              )}
            </button>
          ) : (
            <Link
              href="/login"
              className="h-8 inline-flex items-center gap-1.5 pl-1.5 pr-3 text-[11px] font-cinzel rounded-full border border-[#DDD5C5] bg-[#FAF8F2] text-[#1C1917] font-bold active-press shadow-[0_1px_2px_rgba(20,18,16,0.04)]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#111214] text-white shrink-0">
                <UserIcon className="h-3 w-3" />
              </span>
              <span className={lang === 'bn' ? 'font-hind font-bold text-[11px]' : 'font-cinzel text-[11px] font-bold'}>
                {t('লগইন', 'LOGIN')}
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* ========================================================
          1. NATIVE SLIDE-OVER NAVIGATION DRAWER (Mounted via Portal)
          ======================================================== */}
      {mounted && mobileOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs transition-opacity duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="h-full w-[85vw] max-w-xs bg-surface-light border-r border-border-light shadow-2xl flex flex-col justify-between animate-in slide-in-from-left duration-250 ease-out"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-border-light/80 flex items-center justify-between bg-bg-light/50">
              <div className="flex items-center gap-2">
                <BrandLogo showSubtitle={false} />
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-secondary-light hover:bg-border-light/40 active-press transition-colors"
                aria-label="Close Drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Primary Action Button: New Case */}
              <button
                onClick={handleStartNewCase}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-accent-light text-white font-cinzel text-xs font-bold tracking-wider shadow-sm active-press transition-all"
              >
                <Plus className="h-4 w-4" />
                <span>{t('নতুন কেস শুরু করুন', 'START NEW INQUIRY')}</span>
              </button>

              {/* Navigation Menu */}
              <div className="space-y-1">
                <span className="text-[10px] font-cinzel font-bold tracking-widest text-secondary-light/70 uppercase px-2 block">
                  {t('প্রধান পাতা সমূহ', 'NAVIGATION')}
                </span>
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition-all active-press ${
                        isActive
                          ? 'bg-accent-light/15 text-accent-light font-bold'
                          : 'text-primary-light hover:bg-bg-light'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-accent-light" />
                      <span className={lang === 'bn' ? 'font-hind font-semibold text-sm' : 'font-cinzel'}>
                        {link.label}
                      </span>
                    </Link>
                  );
                })}

                {!isInstalled && (
                  <Link
                    href="/download"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition-all active-press ${
                      pathname === '/download'
                        ? 'bg-accent-light/15 text-accent-light font-bold'
                        : 'text-primary-light hover:bg-bg-light'
                    }`}
                  >
                    <Smartphone className="h-4 w-4 shrink-0 text-accent-light" />
                    <span className={lang === 'bn' ? 'font-hind font-semibold text-sm' : 'font-cinzel'}>
                      {t('ওয়েব অ্যাপ ডাউনলোড', 'DOWNLOAD APP')}
                    </span>
                  </Link>
                )}
              </div>

              {/* Recent Question History Section */}
              {user && (
                <div className="space-y-2 pt-2 border-t border-border-light/70">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-[10px] font-cinzel font-bold tracking-widest text-secondary-light/70 uppercase">
                      {t('সাম্প্রতিক প্রশ্ন', 'RECENT QUESTIONS')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openHistoryDrawer('cloud');
                      }}
                      className="text-[10px] text-accent-light font-hind font-semibold hover:underline cursor-pointer"
                    >
                      {t('সব দেখুন', 'View All')}
                    </button>
                  </div>

                  <div className="space-y-1">
                    {loadingHistory ? (
                      <div className="p-3 text-center text-xs text-secondary-light font-hind">
                        {t('লোড হচ্ছে...', 'Loading...')}
                      </div>
                    ) : recentQueries.length === 0 ? (
                      <div className="p-2 text-[11px] text-secondary-light font-hind italic">
                        {t('কোনো পূর্ববর্তী প্রশ্ন নেই', 'No previous queries yet')}
                      </div>
                    ) : (
                      recentQueries.map((item) => (
                        <Link
                          key={item.id}
                          href={`/ask?id=${encodeURIComponent(item.id)}&prompt=${encodeURIComponent(item.question)}`}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-start gap-2 p-2 rounded-lg text-xs text-primary-light hover:bg-bg-light transition-colors"
                        >
                          <Clock className="h-3.5 w-3.5 shrink-0 text-accent-light/80 mt-0.5" />
                          <span className="line-clamp-1 font-hind text-[11px]">{item.question}</span>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-border-light/80 bg-bg-light/40 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-secondary-light">
                <span className="flex items-center gap-1 font-hind">
                  <ShieldCheck className="h-3.5 w-3.5 text-accent-light" />
                  <span>{t('বাংলাদেশ কোড সমর্থিত', 'Bangladesh Code')}</span>
                </span>
                <span className="font-cinzel text-[10px]">v1.0.0</span>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================
          2. DEDICATED MOBILE USER PROFILE BOTTOM SHEET (Mounted via Portal)
          ======================================================== */}
      {mounted && mobileProfileOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs transition-opacity duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileProfileOpen(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-md rounded-t-3xl sm:rounded-2xl border-t sm:border border-border-light bg-surface-light shadow-2xl p-5 pb-safe space-y-4 animate-bottom-sheet max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Indicator Bar */}
            <div className="w-10 h-1 rounded-full bg-secondary-light/30 mx-auto -mt-1 mb-2 sm:hidden" />

            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-border-light/80">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-accent-light/10 text-accent-light">
                  <UserIcon className="h-4 w-4" />
                </span>
                <h3 className="font-cinzel text-sm font-bold tracking-wider text-primary-light">
                  {t('ইউজার অ্যাকাউন্ট ও প্রোফাইল', 'CITIZEN ACCOUNT & PROFILE')}
                </h3>
              </div>
              <button
                onClick={() => setMobileProfileOpen(false)}
                className="p-1.5 rounded-lg text-secondary-light hover:bg-border-light/40 active-press transition-colors"
                aria-label="Close Profile"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* User Identity Card */}
            {user ? (
              <div className="rounded-2xl border border-amber-600/30 bg-amber-500/10 p-4 space-y-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  {user.photoURL ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={user.photoURL}
                      alt={userDisplayName}
                      className="h-12 w-12 rounded-full object-cover ring-2 ring-amber-600/30"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-700 text-lg font-bold text-white uppercase shadow">
                      {userDisplayName.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-primary-light truncate">{userDisplayName}</p>
                    <p className="text-xs text-secondary-light truncate">{user.email}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-300 font-semibold mt-1">
                      <ShieldCheck className="h-3 w-3 text-emerald-700" />
                      <span>{t('অনুমোদিত নাগরিক আইডি', 'Verified Citizen Account')}</span>
                    </span>
                  </div>
                </div>

                {/* Quota Progress */}
                <div className="pt-2 border-t border-amber-600/20 text-xs">
                  <div className="flex items-center justify-between font-semibold text-amber-950">
                    <span className="flex items-center gap-1.5 font-cinzel">
                      <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                      <span>{t('দৈনিক এআই আইনি কোটা', 'Daily AI Legal Quota')}</span>
                    </span>
                    <span className="font-bold">
                      {formattedRemaining} / {formattedDailyLimit} {t('বাকি', 'left')}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-amber-200/60 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-600 to-amber-500 transition-all"
                      style={{ width: `${Math.min(100, Math.max(0, (remainingQuota / dailyLimit) * 100))}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-secondary-light/80 mt-1.5 font-hind">
                    {t(
                      'প্রতিদিন রাত ১২:০০ টায় দৈনিক প্রশ্ন কোটা স্বয়ংক্রিয়ভাবে নবায়ন হয়।',
                      'Daily inquiry allowance refreshes automatically at midnight.'
                    )}
                  </p>
                </div>
              </div>
            ) : null}

            {/* Quick Actions List */}
            <div className="space-y-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileProfileOpen(false);
                  openHistoryDrawer('local');
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-border-light bg-surface-cardLight hover:border-accent-light text-primary-light text-xs font-semibold active-press transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <History className="h-4 w-4 text-accent-light" />
                  <span className="font-hind text-xs">{t('কথোপকথনের ইতিহাস', 'Conversation History')}</span>
                </div>
                <span className="rounded-full bg-border-light/70 px-2 py-0.5 text-[10px] font-bold font-mono text-primary-light">
                  {localHistoryCount}
                </span>
              </button>

              <button
                onClick={handleStartNewCase}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-border-light bg-surface-cardLight hover:border-accent-light text-primary-light text-xs font-semibold active-press transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Plus className="h-4 w-4 text-accent-light" />
                  <span className="font-hind text-xs">{t('নতুন আইনি কেস শুরু করুন', 'Start New Legal Case')}</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-secondary-light" />
              </button>

              <Link
                href="/drafts"
                onClick={() => setMobileProfileOpen(false)}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-border-light bg-surface-cardLight hover:border-accent-light text-primary-light text-xs font-semibold active-press transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 text-accent-light" />
                  <span className="font-hind text-xs">{t('সংরক্ষিত অভিযোগ ও জিডি ড্রাফট', 'Saved Complaint & GD Drafts')}</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-secondary-light" />
              </Link>

              <Link
                href="/sources"
                onClick={() => setMobileProfileOpen(false)}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-border-light bg-surface-cardLight hover:border-accent-light text-primary-light text-xs font-semibold active-press transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 text-accent-light" />
                  <span className="font-hind text-xs">{t('যাচাইকৃত বাংলাদেশ গেজেট ও আইন', 'Verified Statutory Gazettes')}</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-secondary-light" />
              </Link>
            </div>

            {/* Sign Out Button */}
            {user && (
              <div className="pt-2">
                <button
                  onClick={async () => {
                    setMobileProfileOpen(false);
                    await signOutUser();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-red-200 bg-red-50 text-xs font-bold text-red-600 hover:bg-red-100 active-press transition-colors shadow-2xs cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="font-hind">{t('অ্যাকাউন্ট থেকে সাইন আউট', 'Sign Out of Account')}</span>
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </header>
  );
}
