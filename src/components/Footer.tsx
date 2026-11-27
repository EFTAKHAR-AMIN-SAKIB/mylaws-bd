'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from './AppContext';
import { usePwa } from './PwaContext';
import { BrandLogo } from './BrandLogo';
import { ScrollController } from './ScrollController';
import { Scale, ShieldCheck, ExternalLink, AlertTriangle } from 'lucide-react';

export function Footer() {
  const { t } = useApp();
  const { isInstalled } = usePwa();

  if (isInstalled) {
    return null;
  }

  return (
    <footer className="no-print border-t border-border-light/70 bg-surface-light transition-colors relative">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Purpose */}
          <div className="md:col-span-2 space-y-4">
            <BrandLogo showSubtitle={true} />
            <p className="font-hind text-xs text-secondary-light leading-relaxed max-w-md">
              {t(
                'MyLaws বাংলাদেশের সাধারণ মানুষের জন্য একটি আইনি তথ্য ও প্রস্তুতি সহায়ক প্ল্যাটফর্ম। এটি কোনো আইনজীবী, আদালত বা সরকারি সংস্থা নয়। এখানে প্রদত্ত তথ্য কোনো আনুষ্ঠানিক আইনি পরামর্শ বা মামলার চূড়ান্ত সিদ্ধান্ত হিসেবে বিবেচনা করা যাবে না।',
                'MyLaws is a legal information and preparation assistance platform for ordinary people in Bangladesh. It is not a law firm, court, or governmental agency. Information provided is not formal legal advice or a guarantee of legal outcome.'
              )}
            </p>
            <div className="inline-flex items-center gap-2 rounded-md bg-accent-light/5 px-3 py-1.5 text-[11px] text-accent-light border border-accent-light/15">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="font-hind">
                {t(
                  'উৎস নিরীক্ষা: নভেম্বর ২০২৬ · ৪৯টি আইনের ১,০৪৬টি যাচাইকৃত বিধান ও ১০টি প্রমিত খসড়া',
                  'Corpus verified: November 2026 · 1,046 provisions across 49 statutes & 10 statutory drafts'
                )}
              </span>
            </div>
          </div>

          {/* Core Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-light">
              {t('প্রধান লিংক', 'Main Links')}
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-hind">
              <li>
                <Link
                  href="/ask"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('অনলাইন আইনি সহকারী', 'Online Assistant')}
                </Link>
              </li>
              <li>
                <Link
                  href="/drafts"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('অভিযোগ ও জিডি খসড়া', 'Draft Generator')}
                </Link>
              </li>
              <li>
                <Link
                  href="/lawyers"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('আইনজীবী ও চেম্বার ডিরেক্টরি', 'Lawyers Directory')}
                </Link>
              </li>
              <li>
                <Link
                  href="/sources"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('আইনি উৎস ও কার্যপদ্ধতি', 'Sources & Methodology')}
                </Link>
              </li>
              <li>
                <Link
                  href="/download"
                  className="text-secondary-light hover:text-accent-light transition-colors"
                >
                  {t('ওয়েব অ্যাপ ও মোবাইল রোডম্যাপ', 'Web App & Mobile App')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal, Privacy & External Portals */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-light dark:text-primary-dark">
              {t('সরকারি পোর্টাল ও নীতি', 'Official Portals & Policies')}
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a
                  href="https://bdlaws.minlaw.gov.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  <span>{t('বাংলাদেশ কোড (আইন মন্ত্রণালয়)', 'Bangladesh Laws (bdlaws)')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://lima.dife.gov.bd/complaint"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  <span>{t('ডিআইএফই অভিযোগ পোর্টাল (লিমা)', 'DIFE LIMA Complaint')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://gd.police.gov.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  <span>{t('অনলাইন জিডি (বাংলাদেশ পুলিশ)', 'Online GD (Police)')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  {t('গোপনীয়তা নীতি', 'Privacy Policy')}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-secondary-light dark:text-secondary-dark hover:text-accent-light dark:hover:text-accent-dark transition-colors"
                >
                  {t('ব্যবহারের শর্তাবলী', 'Terms of Use')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="mt-8 pt-6 border-t border-border-light/50 dark:border-border-dark/50 flex flex-col sm:flex-row items-center justify-between text-[11px] text-secondary-light dark:text-secondary-dark gap-3">
          <p>
            © {new Date().getFullYear()} MyLaws. {t('সকল অধিকার সংরক্ষিত।', 'All rights reserved.')}
          </p>
          <p className="text-center sm:text-right">
            {t(
              'জাতীয় সরকারি আইনি সহায়তা হেল্পলাইন: ১৬৬৯৯ (টোল-ফ্রি) · পুলিশ জরুরি সেবা: ৯৯৯',
              'National Legal Aid Hotline: 16699 (Toll-Free) · Police Emergency: 999'
            )}
          </p>
        </div>
      </div>

      {/* Floating Scroll-To-Top Controller for All Pages */}
      <ScrollController />
    </footer>
  );
}
