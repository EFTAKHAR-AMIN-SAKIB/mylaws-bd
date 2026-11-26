# ⚖️ MyLaws — Bilingual Legal Information & Document Preparation Platform

> **Source-grounded legal guidance, verified gazette citations, procedural checklists, and print-ready Bangla complaint/GD drafting for citizens in Bangladesh.**  
> Built with Next.js 15 (App Router), React 19, TypeScript 5.7, Tailwind CSS, Firebase Auth, Cloudflare D1, jsPDF, and Vitest.

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Corpus](https://img.shields.io/badge/Corpus-1%2C046%20Provisions%20%7C%2049%20Acts-orange?style=flat)](https://bdlaws.minlaw.gov.bd)
[![License](https://img.shields.io/badge/Domain-Bangladesh%20Law-emerald?style=flat)](https://bdlaws.minlaw.gov.bd)

---

## 📖 Overview & Problem Statement

**Track:** World Problem Solver  
**Declared Advanced Challenges:** `A02` (Intelligent Decisions & Optimization) & `A06` (External API & Fault Tolerance)

In Bangladesh, ordinary citizens routinely encounter everyday legal disputes—such as **unpaid wages, unlawful dismissal, online blackmail, consumer fraud, land grabbing, and domestic violence**—without affordable, trustworthy access to:
1. Which specific statutory Act and section applies to their situation.
2. What mandatory procedural deadlines and official hotlines apply (e.g., 7 working days for wage claims under Labour Act Sec 123, 30 days for consumer complaints under Sec 60, DIFE `16104`, DNCRP `16121`, Legal Aid `16699`, Police `999`).
3. How to turn scattered facts into a properly formatted formal complaint or General Diary (GD) ready to submit to authorities.

Standard AI chatbots frequently hallucinate non-existent legal sections, fabricate remedies, or confuse foreign jurisdictions. **MyLaws** solves this with a **ground-truth-first architecture** anchored directly to **1,046 verified statutory provisions across 49 Bangladesh Acts** sourced from official Ministry of Law gazettes (`bdlaws.minlaw.gov.bd`).

---

## 🧩 Core Functional Modules

- **Bilingual Legal Assistant (`/ask`)**: Accepts Bangla, English, and phonetic Banglish queries (e.g., `"amr boss 2 mash er beton dey na"`). Supports multi-turn clarification, context retention, out-of-jurisdiction rejection, 4-part structured responses, verbatim source inspection, and one-click draft handoff.
- **Bangla Draft Studio & A4 PDF Export (`/drafts`)**: Prepares **10 standardized legal templates** (Police GD, DIFE Wage/Termination Complaint, DNCRP Consumer Complaint, Domestic Violence, Family Court, Land Crime, SRA Sec 9, Mutation, NI Act Sec 138, Bail) with missing-fact placeholders, in-browser editing, and high-DPI HarfBuzz-shaped A4 PDF generation (`src/lib/pdf.ts`) that preserves Bengali conjuncts (`যুক্তাক্ষর`).
- **Verified Statutory Sources Explorer (`/sources`)**: Searchable and category-filterable repository of all **1,046 verified provisions across 49 Acts** with cryptographic content hashes and direct links to `bdlaws.minlaw.gov.bd`.
- **Advocates & Legal Aid Directory (`/lawyers`)**: Searchable directory of Bar Council advocates and National Legal Aid Services Organization (NLASO) panel contacts filterable by division and specialty.
- **Offline App & Corpus Pack (`/download` & `/api/manifest`)**: Installable **PWA Beta** (with Service Worker shell/corpus pre-caching via `public/sw.js`) alongside the 45%-complete offline mobile roadmap and developer preview APK.
- **Account, Quota & History Sync (`/login`, `/api/user/*`)**: Firebase Authentication with Cloudflare D1 persistence for daily query quotas and a dual-tab **Conversation History** drawer (`Locally Saved` + `Cloud Sync` with single/batch/purge deletion).

---

## 🧠 System Architecture & Flow

```text
[User Query: Bangla / English / Banglish]
                 │
                 ▼
        [/api/answer Endpoint]
                 │
  ┌──────────────┴────────────────────────┐
  ▼                                       ▼
[1. Auth, Rate Limit & Quota]    [2. Lexical & Semantic Retrieval]
 • Firebase ID token check        • Banglish phonetic normalizer
 • Per-IP rate limiter            • BM25 ranking over 1,046 provisions
 • D1 daily query quota           • Cloudflare D1 + local fallback
  │                                       │
  └──────────────┬────────────────────────┘
                 ▼
[3. Dual-Engine Grounded Synthesis]
 ├── Primary: Meta AI (when MODEL_API_KEY is configured)
 │    └── Runtime Citation Validator (rejects hallucinated sections)
 └── Resilient Fallback: Deterministic Legal FSM (src/lib/workflow.ts)
      └── Guarantees zero-hallucination 4-part canonical guidance
                 │
                 ▼
[4. Structured Output & Draft Handoff]
 ├── Issue Summary + Plain-Language Explanation
 ├── Verbatim Statutory Citations + Official Gazettes
 ├── Interactive Action Checklist + Verified Hotlines
 └── One-Click Draft Preparation (/drafts) -> Print-Ready A4 PDF
```

---

## 🛡️ Key Engineering Capabilities

1. **External API Integration & Fault Tolerance (`src/lib/meta.ts`, `src/lib/cloudflare.ts`, `src/lib/workflow.ts`)**:
   - External LLM calls use explicit request timeouts and strict runtime citation validation against the verified statutory corpus.
   - Any malformed output, API timeout, rate limit, or unsupported section citation is rejected and transparently handled by the deterministic fallback engine.
   - Cloudflare D1 queries degrade gracefully to the verified in-memory corpus when edge credentials are absent or unreachable.
2. **Multi-Turn Workflow, Banglish Normalization & Complex Script PDF Engine (`src/lib/followup.ts`, `src/lib/retrieval.ts`, `src/lib/drafts.ts`, `src/lib/pdf.ts`)**:
   - Classifies conversational intent, detects missing material facts or contradictory/out-of-jurisdiction premises, and retains context across follow-up turns.
   - Normalizes phonetic Banglish to Bengali legal concepts and carries extracted facts directly into structured Bangla legal drafts rendered via HTML5 Canvas (`Noto Sans Bengali`) + `jsPDF` for crisp multi-page A4 output.

---

## 📚 Covered Legal Categories

| # | Category | Key Statutes Covered |
|---|---|---|
| 1 | **Employment & Labor** (`work`) | Bangladesh Labour Act 2006, Labour Rules 2015, Minimum Wages |
| 2 | **Threats & General Diary** (`threats`) | The Penal Code 1860, CrPC 1898, Police Act 1861, Arms Act 1878, Narcotics Control Act 2018 |
| 3 | **Cyber & Digital Security** (`digital`) | Cyber Protection Act 2026, Pornography Control Act 2012, Copyright Act 2023 |
| 4 | **Consumer Rights & Fraud** (`consumer`) | Consumers' Right Protection Act 2009, Safe Food Act 2013, BSTI Act 2018, Digital Commerce Guidelines 2021 |
| 5 | **Land & Property Disputes** (`land`) | Land Crime Prevention and Redress Act 2023, Specific Relief Act 1877, Premises Rent Control Act 1991, Real Estate Act 2010 |
| 6 | **Domestic Violence & Family Law** (`family`) | Family Courts Act 2023, Domestic Violence Act 2010, Dowry Prohibition Act 2018, MFLO 1961, Parents Care Act 2013 |
| 7 | **Fundamental Rights & Legal Aid** (`rights`) | Constitution of Bangladesh 1972, Legal Aid Services Act 2000, Whistleblower Protection Act 2011 |

---

## 📂 Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── answer/route.ts         # Grounded Q&A synthesis, citation validator & fallback
│   │   ├── drafts/prepare/route.ts # Merges extracted facts into Bangla complaint templates
│   │   ├── manifest/route.ts       # Offline pack & release manifest metadata
│   │   ├── offices/route.ts        # Verified government helpline & office directory API
│   │   ├── sources/route.ts        # Searchable/filterable statutory corpus endpoint
│   │   ├── status/route.ts         # System health & active corpus metadata
│   │   ├── translate/route.ts      # Bilingual translation helper endpoint
│   │   └── user/
│   │       ├── history/route.ts    # User consultation history CRUD
│   │       └── sync/route.ts       # User profile & daily quota synchronization
│   ├── ask/page.tsx                # Interactive legal assistant UI
│   ├── drafts/page.tsx             # Bangla draft studio & A4 PDF export
│   ├── download/page.tsx           # Offline corpus & Android preview info
│   ├── lawyers/page.tsx            # Verified advocates & legal aid directory
│   ├── login/page.tsx              # Firebase authentication page
│   ├── sources/page.tsx            # Searchable 1,046-provision statutory explorer
│   ├── privacy/page.tsx            # Privacy policy
│   ├── terms/page.tsx              # Terms of use & legal disclaimer
│   └── page.tsx                    # Landing page
├── components/                     # Shared UI components, drawers, modals & contexts
├── data/
│   ├── corpus/                     # Canonical acts.json, provisions.json & version.json
│   ├── legal.generated.ts          # Compiled statutory dataset with SHA-256 hashes
│   ├── lawyers.ts                  # Advocate & legal aid directory dataset
│   ├── manifest.ts                 # Release pack metadata
│   └── offices.ts                  # Official government helplines & portals
├── lib/                            # Retrieval, FSM workflow, drafts, PDF, D1 & AI adapter
└── types/contracts.ts              # Shared TypeScript contracts
scripts/
├── compile_release.mjs             # Compiles corpus JSON into TS & offline pack with hashes
└── verify_corpus_consistency.mjs   # Verifies cross-artifact SHA-256 consistency
tests/                              # Vitest unit, integration, workflow & retrieval suites
```

---

## 🚀 Local Setup & Development

### Prerequisites
- **Node.js** 20+ (tested on Node 22)
- **npm** 10+

### 1. Clone & Install
```bash
git clone https://github.com/EFTAKHAR-AMIN-SAKIB/mylaws-bd.git
cd mylaws-bd
npm install
```

### 2. Environment Configuration
Copy `.env.example` to `.env.local` (never commit `.env` or `.env.local` to version control):
```bash
cp .env.example .env.local
```

Key environment variables (see `.env.example` for the full list):
- `MODEL_API_KEY` *(optional)* — Enables external AI synthesis; when omitted or unavailable, the deterministic statutory workflow handles all requests.
- `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_D1_DATABASE_ID` *(optional)* — Enables Cloudflare D1 edge persistence for user history and corpus queries. Initialize tables with `schema.sql`.
- `NEXT_PUBLIC_FIREBASE_*` *(optional)* — Configures Firebase client authentication. Remember to add your deployed domain to **Firebase Console → Authentication → Settings → Authorized domains**.

### 3. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Verify Lint, Types, Tests & Build
```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

---

## 🌐 Deployment

Deploy directly to **Vercel** (or any Node.js host supporting Next.js 15):
1. Import the GitHub repository in Vercel.
2. Configure environment variables from `.env.example` in your Vercel Project Settings.
3. Add your custom domain / deployment hostname to Firebase Authorized Domains if using Firebase Authentication.

---

## 📜 Disclaimer

MyLaws is an **automated legal information and document preparation tool**, not a law firm, court, or substitute for licensed legal counsel. Information provided does not constitute formal legal advice or create an attorney-client relationship. For legal representation or urgent emergencies, consult a Bangladesh Bar Council advocate or call the National Legal Aid Helpline (**16699**) or Police Emergency (**999**).
