'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppContext';
import { usePwa, type PwaPlatform } from '@/components/PwaContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import {
  applicationPageContent,
  MilestoneStatus,
} from '@/data/applicationContent';
import {
  Smartphone,
  Sparkles,
  ArrowRight,
  ChevronDown,
  CheckCircle2,
  Clock,
  Activity,
  Download,
  Laptop,
  Share,
  HelpCircle,
  Layers,
  Globe2,
} from 'lucide-react';

export default function DownloadPage() {
  const { lang, t } = useApp();
  const {
    canInstallPrompt,
    isInstalled,
    platform,
    promptInstall,
    cacheOfflinePack,
  } = usePwa();

  const content = applicationPageContent;
  const progressPercent = content.progress.estimatedPercentage;
  const [guidePlatform, setGuidePlatform] = useState<PwaPlatform>('android');
  const [installFeedbackKey, setInstallFeedbackKey] = useState<
    'already_installed' | 'accepted' | 'dismissed' | 'guide_fallback' | null
  >(null);

  useEffect(() => {
    setGuidePlatform(platform);
  }, [platform]);

  const handleDownloadWebApp = async () => {
    setInstallFeedbackKey(null);
    // Quietly pre-cache core shell & corpus in background without exposing technical UI
    cacheOfflinePack().catch(() => {});

    if (isInstalled) {
      setInstallFeedbackKey('already_installed');
      return;
    }

    if (canInstallPrompt) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        setInstallFeedbackKey('accepted');
      } else if (outcome === 'dismissed') {
        setInstallFeedbackKey('dismissed');
      }
      return;
    }

    // Fallback when browser doesn't trigger native install prompt (e.g., iOS Safari or desktop HTTP)
    const el = document.getElementById('install-guide');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setInstallFeedbackKey('guide_fallback');
  };

  const installFeedback =
    installFeedbackKey === 'already_installed'
      ? t(
          'MyLaws ওয়েব অ্যাপ ইতিমধ্যেই আপনার ডিভাইসে ইনস্টল করা আছে।',
          'MyLaws Web App is already installed on this device.'
        )
      : installFeedbackKey === 'accepted'
      ? t(
          'সফল হয়েছে! MyLaws ওয়েব অ্যাপ আপনার ডিভাইসে যুক্ত হয়েছে।',
          'Success! MyLaws Web App has been added to your device.'
        )
      : installFeedbackKey === 'dismissed'
      ? t(
          'ইনস্টল বাতিল করা হয়েছে। নিচের সহজ ধাপ দেখে যেকোনো সময় ডাউনলোড করতে পারবেন।',
          'Install dismissed. You can follow the quick steps below anytime to add it.'
        )
      : installFeedbackKey === 'guide_fallback'
      ? guidePlatform === 'ios'
        ? t(
            'আইফোনে ইনস্টল করতে Safari-র নিচের Share আইকন চেপে "Add to Home Screen" চাপুন।',
            'On iPhone/iPad, tap the Share button in Safari and select "Add to Home Screen".'
          )
        : guidePlatform === 'android'
        ? t(
            'আপনার ব্রাউজারে সরাসরি পপ-আপ না এলে Chrome মেনু (⋮) থেকে "Install app" বা "Add to Home screen" চাপুন, অথবা নিচ থেকে Android APK ফাইল ডাউনলোড করুন।',
            'Tap Chrome menu (⋮) → "Install app" or "Add to Home screen", or use the Android Preview APK option below.'
          )
        : t(
            'ব্রাউজারের অ্যাড্রেস বারের ডানদিকের Install আইকনে ক্লিক করে ১ ক্লিকেই ওয়েব অ্যাপটি নামিয়ে নিন।',
            'Click the Install icon on the right side of your browser address bar to add MyLaws as a desktop app.'
          )
      : null;

  const getStatusBadge = (status: MilestoneStatus) => {
    switch (status) {
      case 'ready':
        return {
          label: t('সম্পন্ন', 'Ready'),
          className: 'bg-emerald-800/10 text-emerald-900 border-emerald-800/25',
          icon: CheckCircle2,
        };
      case 'in_progress':
      default:
        return {
          label: t('কাজ চলছে', 'In Progress'),
          className: 'bg-amber-800/15 text-amber-950 border-amber-800/30 font-semibold',
          icon: Activity,
        };
    }
  };

  const formatFriendlyDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-');
    if (lang === 'bn') {
      const bnMonths: Record<string, string> = {
        '01': 'জানুয়ারি',
        '02': 'ফেব্রুয়ারি',
        '03': 'মার্চ',
        '04': 'এপ্রিল',
        '05': 'মে',
        '06': 'জুন',
        '07': 'জুলাই',
        '08': 'আগস্ট',
        '09': 'সেপ্টেম্বর',
        '10': 'অক্টোবর',
        '11': 'নভেম্বর',
        '12': 'ডিসেম্বর',
      };
      return `${parseInt(day, 10)} ${bnMonths[month] || month}, ${year}`;
    }
    const enDate = new Date(`${dateStr}T00:00:00`);
    return enDate.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-light text-primary-light transition-colors bg-parchment-grid">
      <Header />

      <main className="flex-1 py-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-14 sm:space-y-16">
        {/* ========================================================================= */}
        {/* SECTION 1: CLEAN HERO WITH ONE UNMISTAKABLE DOWNLOAD WEB APP BUTTON       */}
        {/* ========================================================================= */}
        <section
          aria-labelledby="hero-heading"
          className="relative text-center max-w-3xl mx-auto space-y-6 pt-2 sm:pt-4"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-light/30 bg-accent-light/10 px-4 py-1.5 text-xs font-semibold text-accent-light font-hind">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t(
                `ওয়েব অ্যাপ এখনই প্রস্তুত · অফলাইন নেটিভ অ্যাপ ${progressPercent}% সম্পন্ন`,
                `Web App Ready Now · Native Offline App ${progressPercent}% Complete`
              )}
            </span>
          </div>

          <h1
            id="hero-heading"
            className="font-anek font-extrabold text-3xl sm:text-5xl text-primary-light tracking-tight leading-[1.18]"
          >
            {t(
              'ফোন বা পিসিতে অ্যাপের মতো ব্যবহার করুন MyLaws।',
              'Use MyLaws Like an App — Right Now.'
            )}
          </h1>

          <p className="font-hind text-base sm:text-lg text-secondary-light leading-relaxed max-w-2xl mx-auto">
            {t(
              `আমাদের পূর্ণাঙ্গ অফলাইন নেটিভ অ্যান্ড্রয়েড অ্যাপের কাজ এখনো চলছে (${progressPercent}% সম্পন্ন)। সেটি তৈরি হওয়ার আগেই এখন আপনি এক ক্লিকে MyLaws ওয়েব অ্যাপ ডাউনলোড করে হোম স্ক্রিন থেকে সরাসরি ব্যবহার করতে পারবেন।`,
              `Our pure offline native Android app is currently ${progressPercent}% built and in active development. Until it launches, download the MyLaws Web App in one click—it sits on your home screen and opens full-screen like a real mobile app.`
            )}
          </p>

          {/* Primary Download Web App Action */}
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            {isInstalled ? (
              <Link
                href="/ask"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-[#141210] hover:bg-[#231F1C] text-white shadow-lg hover:shadow-xl transition-all active:scale-[0.98]"
              >
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <div className="text-left">
                  <span className="block font-hind font-bold text-sm sm:text-base leading-tight">
                    {t('ইনস্টল করা অ্যাপ খুলুন', 'Open Installed App')}
                  </span>
                  <span className="block font-hind text-[11px] text-white/75">
                    {t('সরাসরি আইনি সহকারী চালু করুন', 'Launch AI Legal Assistant')}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#C9A96E] ml-1" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleDownloadWebApp}
                className="group inline-flex items-center justify-center gap-3.5 px-8 py-4 rounded-2xl bg-[#141210] hover:bg-[#231F1C] text-white shadow-lg hover:shadow-xl transition-all active:scale-[0.98] cursor-pointer"
              >
                <span className="h-10 w-10 rounded-xl bg-[#C9A96E]/15 border border-[#C9A96E]/35 flex items-center justify-center text-[#C9A96E] shrink-0 group-hover:scale-105 transition-transform">
                  <Download className="h-5 w-5" />
                </span>
                <div className="text-left">
                  <span className="block font-hind font-bold text-sm sm:text-base leading-tight">
                    {t('ওয়েব অ্যাপ ডাউনলোড করুন', 'Download Web App')}
                  </span>
                  <span className="block font-hind text-[11px] text-white/75">
                    {t('Android, iPhone ও PC-তে তাৎক্ষণিক ইনস্টল', 'Instant install on Android, iPhone & PC')}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#C9A96E] ml-1 group-hover:translate-x-0.5 transition-transform" />
              </button>
            )}

            <Link
              href="/ask"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border border-border-light bg-surface-light hover:bg-surface-cardLight hover:border-accent-light/50 text-primary-light text-xs sm:text-sm font-bold font-hind transition-all shadow-xs"
            >
              <Globe2 className="h-4 w-4 text-accent-light" />
              <span>{t('ব্রাউজারে ব্যবহার করুন', 'Use in Browser Now')}</span>
            </Link>
          </div>

          {installFeedback && (
            <div
              role="status"
              className="max-w-xl mx-auto rounded-2xl border border-accent-light/35 bg-surface-cardLight px-5 py-3 text-xs sm:text-sm text-primary-light font-hind shadow-xs animate-in fade-in duration-200"
            >
              {installFeedback}
            </div>
          )}
        </section>

        {/* ========================================================================= */}
        {/* SECTION 2: SIMPLE DEVICE INSTALL GUIDE & WHAT'S INCLUDED TODAY            */}
        {/* ========================================================================= */}
        <section
          id="install-guide"
          aria-labelledby="install-guide-heading"
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Left: Clean 3-Step Device Setup */}
          <div className="lg:col-span-7 p-6 sm:p-7 rounded-3xl border border-border-light/90 bg-surface-light shadow-sm space-y-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-cinzel font-bold uppercase tracking-wider text-accent-light">
                <Smartphone className="h-3.5 w-3.5" />
                <span>{t('সহজ ইনস্টল গাইড', 'QUICK SETUP')}</span>
              </div>
              <h2
                id="install-guide-heading"
                className="font-anek text-xl sm:text-2xl font-extrabold text-primary-light"
              >
                {t('১০ সেকেন্ডে আপনার ডিভাইসে যোগ করুন', 'Add to Your Device in 10 Seconds')}
              </h2>
            </div>

            {/* Platform Tabs */}
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { id: 'android' as const, label: 'Android', icon: Smartphone },
                { id: 'ios' as const, label: 'iPhone / iPad', icon: Smartphone },
                { id: 'desktop' as const, label: t('কম্পিউটার', 'Computer'), icon: Laptop },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const active = guidePlatform === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGuidePlatform(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'border-accent-light bg-accent-light/12 text-accent-light'
                        : 'border-border-light bg-surface-cardLight text-secondary-light hover:text-primary-light'
                    }`}
                  >
                    <TabIcon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-surface-cardLight border border-border-light/80 space-y-3 text-xs sm:text-sm font-hind">
              {guidePlatform === 'android' && (
                <>
                  <p className="font-bold text-primary-light">
                    {t('অ্যান্ড্রয়েড ফোনে যেভাবে যোগ করবেন (Chrome):', 'On Android (Chrome):')}
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-secondary-light leading-relaxed">
                    <li>
                      {t(
                        'উপরের "ওয়েব অ্যাপ ডাউনলোড করুন" বাটনে চাপুন এবং পপ-আপ এলে "Install" চাপুন।',
                        'Tap "Download Web App" above and confirm "Install" when prompted.'
                      )}
                    </li>
                    <li>
                      {t(
                        'পপ-আপ না এলে Chrome-এর ডানদিকের মেনু (⋮) খুলে "Install app" অথবা "Add to Home screen" চাপুন।',
                        'If no popup appears, open the Chrome menu (⋮) and tap "Install app" or "Add to Home screen".'
                      )}
                    </li>
                    <li>
                      {t(
                        'ফোনের হোম স্ক্রিন থেকে সরাসরি সাধারণ অ্যাপের মতো MyLaws চালু করুন।',
                        'Open MyLaws straight from your home screen just like any mobile app.'
                      )}
                    </li>
                  </ol>

                  {content.experimentalRelease.enabled && content.experimentalRelease.manifest.apkUrl && (
                    <div className="pt-3 mt-2 border-t border-border-light/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <span className="text-secondary-light">
                        {t('অ্যান্ড্রয়েড প্রিভিউ APK ফাইল লাগলে:', 'Prefer a direct Android .apk preview file?')}
                      </span>
                      <a
                        href={content.experimentalRelease.manifest.apkUrl}
                        download="MyLaws-Preview.apk"
                        className="inline-flex items-center gap-1.5 font-bold text-accent-light hover:underline shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{t('প্রিভিউ APK ডাউনলোড (১০.৩ MB)', 'Download Preview APK (10.3 MB)')}</span>
                      </a>
                    </div>
                  )}
                </>
              )}

              {guidePlatform === 'ios' && (
                <>
                  <p className="font-bold text-primary-light">
                    {t('আইফোন বা আইপ্যাডে যেভাবে যোগ করবেন (Safari):', 'On iPhone / iPad (Safari):')}
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-secondary-light leading-relaxed">
                    <li>
                      {t('এই পেজটি Safari ব্রাউজারে খুলুন।', 'Open this page in Safari.')}
                    </li>
                    <li className="flex items-start gap-1.5">
                      <Share className="h-4 w-4 text-accent-light shrink-0 mt-0.5" />
                      <span>
                        {t(
                          'নিচের Share আইকনে চাপুন এবং নিচে স্ক্রল করে "Add to Home Screen" নির্বাচন করুন।',
                          'Tap the Share icon at the bottom, scroll down, and tap "Add to Home Screen".'
                        )}
                      </span>
                    </li>
                    <li>
                      {t(
                        'উপরের "Add" চাপলেই ফোনের হোম স্ক্রিনে MyLaws অ্যাপ যুক্ত হবে।',
                        'Tap "Add" in the top-right to place the MyLaws app icon on your home screen.'
                      )}
                    </li>
                  </ol>
                </>
              )}

              {guidePlatform === 'desktop' && (
                <>
                  <p className="font-bold text-primary-light">
                    {t('কম্পিউটার বা ল্যাপটপে যেভাবে যোগ করবেন (Chrome / Edge):', 'On Windows / Mac (Chrome / Edge):')}
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-secondary-light leading-relaxed">
                    <li>
                      {t(
                        'উপরের "ওয়েব অ্যাপ ডাউনলোড করুন" বাটনে ক্লিক করুন, অথবা অ্যাড্রেস বারের ডানদিকে থাকা Install আইকনে ক্লিক করুন।',
                        'Click "Download Web App" above, or click the Install icon on the right side of the address bar.'
                      )}
                    </li>
                    <li>
                      {t(
                        '"Install" নিশ্চিত করলে MyLaws আলাদা অ্যাপ উইন্ডো হিসেবে ওপেন হবে।',
                        'Confirm "Install" to run MyLaws in its own dedicated app window.'
                      )}
                    </li>
                  </ol>
                </>
              )}
            </div>
          </div>

          {/* Right: Available Today vs Native Offline App (45%) */}
          <div className="lg:col-span-5 p-6 sm:p-7 rounded-3xl border border-border-light/90 bg-surface-light shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-cinzel font-bold uppercase tracking-wider text-accent-light">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t('সুবিধাসমূহ', 'WHAT YOU GET')}</span>
                </div>
                <h3 className="font-anek text-xl font-extrabold text-primary-light">
                  {t('এখন কী পাবেন ও সামনে কী আসছে', 'Ready Today vs. Coming Next')}
                </h3>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/8 border border-emerald-700/20 space-y-2 text-xs font-hind">
                <p className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>{t('ওয়েব অ্যাপে এখনই পাচ্ছেন', 'Included in Web App Today')}</span>
                </p>
                <ul className="space-y-1.5 text-emerald-950/90 pl-1">
                  <li>• {t('বাংলা ও ইংরেজি এআই আইনি সহকারী', 'Bangla & English AI Legal Assistant')}</li>
                  <li>• {t('১,০৪৬টি যাচাইকৃত আইন ও ১৩০+ আইনজীবী তালিকা', '1,046 Verified Laws & 130+ Advocate Directory')}</li>
                  <li>• {t('১০টি আইনি আবেদন ও A4 বাংলা PDF ডাউনলোড', '10 Legal Templates & A4 Bangla PDF Export')}</li>
                  <li>• {t('হোম স্ক্রিন আইকন ও ফুল-স্ক্রিন অ্যাপ অভিজ্ঞতা', 'Home-Screen App Icon & Full-Screen View')}</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-700/25 space-y-2 text-xs font-hind">
                <p className="font-bold text-amber-950 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-amber-800 shrink-0" />
                  <span>{t(`নেটিভ অফলাইন অ্যাপ (${progressPercent}% সম্পন্ন)`, `Native Offline App (${progressPercent}% Built)`)}</span>
                </p>
                <ul className="space-y-1.5 text-amber-950/90 pl-1">
                  <li>• {t('ইন্টারনেট ছাড়াই ১০০% অফলাইন আইনি সমাধান', '100% internet-free on-device legal answers')}</li>
                  <li>• {t('অফলাইনে খসড়া ও মামলার তথ্য সংরক্ষণ', 'Offline saved case drafts and checklists')}</li>
                  <li>• {t('কম দামের ১/২ জিবি র‍্যামের ফোনের জন্য বিশেষ বিল্ড', 'Dedicated lightweight build for 1 GB / 2 GB RAM phones')}</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3: NATIVE MOBILE APP PROGRESS (45% COMPLETE)                      */}
        {/* ========================================================================= */}
        <section
          id="progress"
          aria-labelledby="progress-heading"
          className="scroll-mt-24 p-6 sm:p-8 rounded-3xl border border-border-light/90 bg-surface-light shadow-sm space-y-6"
        >
          <div className="space-y-2 border-b border-border-light/60 pb-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-light uppercase tracking-wider font-cinzel">
              <Layers className="h-3.5 w-3.5" />
              <span>{t('নেটিভ অ্যাপ রোডম্যাপ', 'Native App Roadmap')}</span>
            </div>
            <h2
              id="progress-heading"
              className="font-anek text-2xl sm:text-3xl font-extrabold text-primary-light"
            >
              {lang === 'bn' ? content.progress.headingBn : content.progress.headingEn}
            </h2>
            <p className="font-hind text-sm text-secondary-light leading-relaxed max-w-3xl">
              {lang === 'bn' ? content.progress.subheadingBn : content.progress.subheadingEn}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
              <span className="text-xs sm:text-sm font-semibold text-primary-light font-hind">
                {t('নেটিভ অ্যান্ড্রয়েড APK উন্নয়ন অগ্রগতি', 'Native Android APK development progress')}
              </span>
              <span className="text-lg sm:text-2xl font-bold font-anek text-accent-light shrink-0">
                {lang === 'bn'
                  ? `ইতিমধ্যেই ${progressPercent}% সম্পন্ন`
                  : `${progressPercent}% Completed`}
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={
                lang === 'bn'
                  ? `নেটিভ অ্যান্ড্রয়েড অ্যাপের উন্নয়ন অগ্রগতি ${progressPercent} শতাংশ সম্পন্ন`
                  : `Native Android app development progress: ${progressPercent} percent completed`
              }
              className="h-3.5 w-full bg-border-light/50 rounded-full overflow-hidden p-0.5 border border-border-light/70 shadow-inner"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent-light via-accent-gold to-accent-light transition-all duration-700 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-secondary-light font-hind">
              <p className="font-medium text-primary-light/90">
                {lang === 'bn' ? content.progress.estimateNoteBn : content.progress.estimateNoteEn}
              </p>
              {content.progress.lastUpdated && (
                <p className="shrink-0 font-medium text-secondary-light">
                  {t('হালনাগাদ: ', 'Updated: ')}
                  {formatFriendlyDate(content.progress.lastUpdated)}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.progress.milestones.map((milestone) => {
              const badge = getStatusBadge(milestone.status);
              const BadgeIcon = badge.icon;
              return (
                <div
                  key={milestone.id}
                  className="p-5 rounded-2xl bg-surface-cardLight border border-border-light/80 space-y-2.5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <h3 className="font-anek text-base font-bold text-primary-light">
                      {lang === 'bn' ? milestone.titleBn : milestone.titleEn}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border shrink-0 ${badge.className}`}
                    >
                      <BadgeIcon className="h-3 w-3" />
                      <span>{badge.label}</span>
                    </span>
                  </div>
                  <p className="font-hind text-xs text-secondary-light leading-relaxed">
                    {lang === 'bn' ? milestone.descriptionBn : milestone.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4: SHORT ESSENTIAL FAQ & CLEAN BOTTOM CTA                         */}
        {/* ========================================================================= */}
        <section aria-labelledby="faq-heading" className="space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-light uppercase tracking-wider font-cinzel">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{t('প্রশ্নোত্তর', 'FAQ')}</span>
            </div>
            <h2
              id="faq-heading"
              className="font-anek text-2xl sm:text-3xl font-extrabold text-primary-light"
            >
              {lang === 'bn' ? content.faqs.headingBn : content.faqs.headingEn}
            </h2>
          </div>

          <div className="space-y-3">
            {content.faqs.items.map((faq) => (
              <details
                key={faq.id}
                className="group rounded-2xl border border-border-light/80 bg-surface-light p-4 sm:p-5 transition-all open:bg-surface-cardLight"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-anek text-sm sm:text-base font-bold text-primary-light">
                  <span>{lang === 'bn' ? faq.questionBn : faq.questionEn}</span>
                  <ChevronDown className="h-4 w-4 text-secondary-light group-open:rotate-180 transition-transform shrink-0" />
                </summary>
                <div className="pt-3 border-t border-border-light/40 mt-3 font-hind text-xs sm:text-sm text-secondary-light leading-relaxed">
                  {lang === 'bn' ? faq.answerBn : faq.answerEn}
                </div>
              </details>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="cta-heading"
          className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-surface-light via-surface-cardLight to-surface-light border border-accent-light/30 shadow-md text-center space-y-5"
        >
          <div className="space-y-2 max-w-xl mx-auto">
            <h2
              id="cta-heading"
              className="font-anek text-2xl sm:text-3xl font-extrabold text-primary-light"
            >
              {t('অপেক্ষা না করে আজই MyLaws ব্যবহার শুরু করুন', 'Start Using MyLaws Today')}
            </h2>
            <p className="font-hind text-xs sm:text-sm text-secondary-light leading-relaxed">
              {t(
                'নেটিভ অফলাইন অ্যাপের কাজ ৪৫% সম্পন্ন—এরই মাঝে আপনার ফোনে ওয়েব অ্যাপ ডাউনলোড করুন অথবা ব্রাউজার থেকেই আইনি সহায়তা নিন।',
                'Our native offline app is 45% complete—download the Web App on your device right now or start in your browser.'
              )}
            </p>
          </div>

          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            {!isInstalled && (
              <button
                type="button"
                onClick={handleDownloadWebApp}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#141210] hover:bg-[#231F1C] text-white text-xs sm:text-sm font-bold font-hind transition-all shadow-md cursor-pointer"
              >
                <Download className="h-4 w-4 text-[#C9A96E]" />
                <span>{t('ওয়েব অ্যাপ ডাউনলোড করুন', 'Download Web App')}</span>
              </button>
            )}
            <Link
              href="/ask"
              className="bracket-btn inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-xs sm:text-sm font-bold tracking-wider"
            >
              <span>{t('আইনি সহকারী খুলুন', 'Open AI Assistant')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
