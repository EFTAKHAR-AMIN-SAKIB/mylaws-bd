/**
 * MyLaws Application Page Configuration & Content Source
 *
 * Single source of truth for /download progress, milestones, and essential FAQs.
 */

import { androidReleaseManifest } from './manifest';
import type { AndroidReleaseManifest } from '@/types/contracts';

export type MilestoneStatus = 'planned' | 'in_progress' | 'testing' | 'ready';

export interface MilestoneItem {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  status: MilestoneStatus;
}

export interface FaqItem {
  id: string;
  questionBn: string;
  questionEn: string;
  answerBn: string;
  answerEn: string;
}

export interface ApplicationPageContent {
  progress: {
    headingBn: string;
    headingEn: string;
    subheadingBn: string;
    subheadingEn: string;
    estimatedPercentage: number;
    estimateNoteBn: string;
    estimateNoteEn: string;
    lastUpdated: string | null;
    milestones: MilestoneItem[];
  };
  faqs: {
    headingBn: string;
    headingEn: string;
    items: FaqItem[];
  };
  experimentalRelease: {
    enabled: boolean;
    manifest: AndroidReleaseManifest;
  };
}

export const applicationPageContent: ApplicationPageContent = {
  progress: {
    headingBn: 'পূর্ণাঙ্গ অফলাইন মোবাইল অ্যাপ — ৪৫% সম্পন্ন',
    headingEn: 'Native Offline Mobile App — 45% Complete',
    subheadingBn:
      'ইন্টারনেট ছাড়াও যে কোনো সাধারণ অ্যান্ড্রয়েড ফোনে যেন আইনি সমাধান ও খসড়া পাওয়া যায়, সে লক্ষ্যে আমাদের মূল নেটিভ মোবাইল অ্যাপটি তৈরি হচ্ছে।',
    subheadingEn:
      'We are building a dedicated offline-first Android app so every citizen can access verified legal guidance and drafts even with zero internet.',
    estimatedPercentage: 45,
    estimateNoteBn:
      'অ্যাপের ডিজাইন ও আইনি ডাটাবেজ কাঠামো প্রস্তুত। বর্তমানে অফলাইন আইনি সার্চ ও ফোনে খসড়া সংরক্ষণের কাজ চলছে।',
    estimateNoteEn:
      'App interface and legal database structure are complete. On-device offline search and local draft storage are currently in active development.',
    lastUpdated: '2026-11-26',
    milestones: [
      {
        id: 'app_design',
        titleBn: 'সহজ ডিজাইন ও কম র‍্যামের ফোনে গতি',
        titleEn: 'Clean Design & Low-RAM Speed',
        descriptionBn:
          '১ জিবি বা ২ জিবি র‍্যামের সাধারণ স্মার্টফোনেও যেন অ্যাপটি দ্রুত এবং পরিষ্কার বাংলা ফন্টে চলে, সেই ইন্টারফেস সম্পন্ন হয়েছে।',
        descriptionEn:
          'Built to run smoothly on budget 1 GB / 2 GB RAM phones with clear, legible Bangla typography.',
        status: 'ready',
      },
      {
        id: 'offline_answers',
        titleBn: 'ইন্টারনেট ছাড়াই ১,০৪৬টি আইনের উত্তর',
        titleEn: 'Offline 1,046 Laws Search',
        descriptionBn:
          'ইন্টারনেট সংযোগ না থাকলেও ফোনের ভেতর থেকেই ৪৯টি আইন ও ১,০৪৬টি ধারা খুঁজে সমাধান দেখানোর ইঞ্জিন তৈরি হচ্ছে।',
        descriptionEn:
          'In-device search engine across 49 Bangladesh Acts and 1,046 verified sections without needing internet.',
        status: 'in_progress',
      },
      {
        id: 'checklists_drafts',
        titleBn: 'অফলাইনে করণীয় ও আবেদন খসড়া তৈরি',
        titleEn: 'Offline Checklists & Drafts',
        descriptionBn:
          'প্রমাণ সংরক্ষণের ধাপ এবং থানার জিডি বা অভিযোগের খসড়া ইন্টারনেট ছাড়াই ফোনে তৈরি ও সেভ করার সুবিধা যুক্ত হচ্ছে।',
        descriptionEn:
          'Step-by-step evidence checklists and formal Police GD or complaint drafts saved privately on your phone.',
        status: 'in_progress',
      },
      {
        id: 'cloud_sync',
        titleBn: 'স্বয়ংক্রিয় আইন ও গেজেট হালনাগাদ',
        titleEn: 'Automatic Law Updates',
        descriptionBn:
          'ফোনে ইন্টারনেট সংযোগ এলেই নতুন সরকারি গেজেট ও আইনি সংশোধনী স্বয়ংক্রিয়ভাবে আপডেট হওয়ার ব্যবস্থা তৈরি হচ্ছে।',
        descriptionEn:
          'Automatic background syncing whenever you go online so your legal library stays up to date.',
        status: 'in_progress',
      },
    ],
  },
  faqs: {
    headingBn: 'সাধারণ প্রশ্নোত্তর',
    headingEn: 'Common Questions',
    items: [
      {
        id: 'web_app_how',
        questionBn: 'ওয়েব অ্যাপটি কীভাবে ফোনে বা কম্পিউটারে কাজ করে?',
        questionEn: 'How does the Web App work on my phone or computer?',
        answerBn:
          'উপরের "ওয়েব অ্যাপ ডাউনলোড করুন" বাটনে ক্লিক করলে MyLaws সরাসরি আপনার ফোনের হোম স্ক্রিনে বা কম্পিউটারে একটি অ্যাপ আইকন হিসেবে যুক্ত হবে। এটি চালু করলে সাধারণ অ্যাপের মতোই পূর্ণ স্ক্রিনে খুলবে এবং এআই সহকারী, আইনজীবী ডিরেক্টরি ও বাংলা PDF খসড়া সবই ব্যবহার করা যাবে।',
        answerEn:
          'Clicking "Download Web App" adds MyLaws directly to your phone home screen or desktop as a standalone app icon. It opens full-screen without browser clutter and gives you full access to the AI Assistant, Advocate Directory, and Bangla PDF Draft Studio.',
      },
      {
        id: 'native_app_45',
        questionBn: 'নেটিভ অ্যান্ড্রয়েড অ্যাপের কাজ কতদূর এগিয়েছে?',
        questionEn: 'How far along is the native Android app?',
        answerBn:
          'আমাদের পূর্ণাঙ্গ অফলাইন নেটিভ অ্যান্ড্রয়েড অ্যাপের ৪৫% কাজ ইতিমধ্যেই সম্পন্ন হয়েছে। ডিজাইন ও মূল ডাটাবেজ কাঠামো শেষ—এখন ইন্টারনেট ছাড়া অন-ডিভাইস সার্চ ও পারফরম্যান্স পরীক্ষার কাজ চলছে। সেটি তৈরি না হওয়া পর্যন্ত ওয়েব অ্যাপটি এখনই সম্পূর্ণ বিনামূল্যে ব্যবহার করা যাচ্ছে।',
        answerEn:
          'Our standalone offline Android app is currently 45% complete. The UI and legal database architecture are finished, and we are actively building offline on-device search and local storage. Until it launches, the Web App gives you instant access right away.',
      },
      {
        id: 'use_without_install',
        questionBn: 'অ্যাপ ডাউনলোড না করেই কি এখন ওয়েবসাইটে সব সুবিধা পাওয়া যাবে?',
        questionEn: 'Can I use everything right now without installing anything?',
        answerBn:
          'হ্যাঁ! কোনো কিছু ডাউনলোড বা লগইন ছাড়াই আপনি এখনই ওয়েবসাইটে (/ask ও /drafts) গিয়ে এআই আইনি সহায়তা নিতে পারবেন এবং প্রিন্ট-রেডি A4 বাংলা পিডিএফ আবেদনপত্র ডাউনলোড করতে পারবেন।',
        answerEn:
          'Yes! You can use the full AI Legal Assistant (/ask), browse all 1,046 statutory sections (/sources), and export print-ready A4 Bangla PDF drafts (/drafts) directly in your browser right now with zero sign-up.',
      },
    ],
  },
  experimentalRelease: {
    enabled: true,
    manifest: androidReleaseManifest,
  },
};
