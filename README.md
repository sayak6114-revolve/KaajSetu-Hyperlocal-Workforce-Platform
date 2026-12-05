# Karmajeevi — Hyperlocal Workforce Platform for MSMEs & Verified Skilled Workers

**Eastern Region Industrial Cluster Workforce Platform (West Bengal, Bihar & Jharkhand)**

Karmajeevi (formerly KaajSetu) is a full-stack hyperlocal workforce platform that connects Micro, Small, and Medium Enterprises (MSMEs) with verified local skilled workers across industrial clusters in Eastern India. It replaces fragmented word-of-mouth hiring with **2–15 km proximity matching**, **real-time availability calendars**, **role-based access & navigation**, **state-specific multilingual UI & bilingual digital work agreements**, **assisted DIC/ITI Kiosk onboarding**, **₹99–₹199 pay-per-hire facilitation billing**, **District Industries Centre (DIC) analytics**, and tamper-evident **Portable Skill Passports**.

---

## Table of Contents

1. [Problem & Solution Overview](#1-problem--solution-overview)
2. [Target Industrial Clusters & Language Policy](#2-target-industrial-clusters--language-policy)
3. [System Architecture & Repository Structure](#3-system-architecture--repository-structure)
4. [Detailed Module Walkthrough](#4-detailed-module-walkthrough)
5. [Multi-Factor Matching Engine](#5-multi-factor-matching-engine)
6. [Database Layer & Cloud Integrations](#6-database-layer--cloud-integrations)
7. [API Reference](#7-api-reference)
8. [Revenue Model & District KPIs](#8-revenue-model--district-kpis)
9. [Local Setup, Verification & Demo Walkthrough](#9-local-setup-verification--demo-walkthrough)

---

## 1. Problem & Solution Overview

### The Problem
- **MSMEs** frequently struggle to find reliable, verified tradespeople for urgent, short-term, or project-based work (e.g., 5–15 day production batches), taking 5–7 days via informal word-of-mouth.
- **Skilled local workers** (machine operators, lathe/CNC operators, electricians, welders, powerloom operators, dyeing technicians) lack structured access to nearby verified jobs and have no formal way to prove work history without a résumé.
- **Existing national job portals** target salaried urban roles and fail in semi-urban clusters due to unverified credentials, lack of regional language/voice support, and no real-time date availability.

### The Karmajeevi Solution
1. **MSME Verification:** Validates enterprises using **Udyam Registration ID** and **GST details** so every posted requirement is genuine.
2. **Role-Based Auth & Assisted Kiosk Onboarding:** Supports mobile OTP login (`/login`) with role-guarded workspaces (`/msme`, `/worker`, `/kiosk`, `/dic`) alongside 1-minute assisted walk-in onboarding (`/kiosk`, `/onboard`) with ID checks, document scan uploads, and prior work history.
3. **Hyperlocal Multi-Factor Matching:** Ranks verified workers within a **2–15 km daily commute radius** using trade competency, Haversine distance, real-time calendar overlap, and trust scores.
4. **Bilingual Digital Work Agreements & Two-Way Ratings:** Generates clear work orders in English + the state's regional language with OTP confirmation, preventing wage disputes.
5. **Portable Skill Passport:** Auto-updates on job completion with SHA-256 integrity seals, QR verification, and OTP-authenticated employer endorsements.

---

## 2. Target Industrial Clusters & Language Policy

Karmajeevi enforces state-appropriate bilingual support across MSME dashboards, worker PWAs, digital work agreements, and onboarding forms, plus a persistent header language switcher (`English`, `বাংলা`, `हिन्दी`):

| Cluster ID | Cluster Name | State / District | Allowed Languages & Voice Dialects | Dominant Trades | Institutional Anchor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `howrah-eng` | **Howrah Light Engineering Cluster** | West Bengal (Howrah) | **Bengali (`বাংলা`) + English** | Machine Operator, Lathe & CNC Operator, Industrial Electrician, Arc & MIG Welder, Foundry Technician | DIC Howrah & Belur ITI Hub |
| `bhagalpur-silk` | **Bhagalpur Silk & MSME Cluster** | Bihar (Bhagalpur) | **Hindi (`हिन्दी`) + English** *(with Maithili/Bhojpuri voice dialect)* | Powerloom Operator, Dyeing & Finishing Tech, Textile Designer, Industrial Electrician | DIC Bhagalpur & Weavers Service Centre |
| `adityapur-auto` | **Adityapur Industrial Area** | Jharkhand (Seraikela-Kharsawan) | **Hindi (`हिन्दी`) + English** *(with Nagpuri/Santali voice greeting)* | Auto-Component Machinist, Machine Operator, Press & Tool Fitter, Welder | DIC Seraikela-Kharsawan & Adityapur ITI |

> **i18n Review Note:** All UI strings live in `src/lib/translations/` (`en.ts`, `bn.ts`, `hi.ts`). The Hindi (`hi.ts`) and Bengali (`bn.ts`) UI translations are marked for native-speaker review before production release.

---

## 3. System Architecture & Repository Structure

The application is built with **Next.js 15 (App Router, TypeScript)**, **Tailwind CSS v4**, **Leaflet + OpenStreetMap**, **Node.js `node:sqlite`** (with a PostgreSQL/Supabase schema provided for cloud deployment), and a **Python multi-factor matching engine** with TypeScript parity fallback.

```text
KaajSetu-Hyperlocal-Workforce-Platform/
├── .env.example                     # Optional cloud credentials (PostgreSQL, Supabase, WhatsApp, Razorpay)
├── .nvmrc                           # Node.js 22.16.0 version pin
├── render.yaml                      # Render Blueprint deployment config
├── vercel.json                      # Vercel Next.js deployment config
├── database/
│   └── schema.sql                   # Production PostgreSQL / Supabase schema (all 10 tables)
├── matching-engine/
│   └── matcher.py                   # Python multi-factor matching engine (CLI + HTTP mode)
├── public/
│   ├── icon.svg                     # Karmajeevi PWA app icon (saffron theme)
│   ├── llms.txt                     # Plain-text AI/crawler platform summary
│   ├── manifest.json                # Web App Manifest for installable Worker PWA
│   ├── robots.txt                   # Crawler allow rules
│   ├── sitemap.xml                  # Public page sitemap
│   └── sw.js                        # Service Worker for offline-tolerant static/page caching
├── scripts/
│   ├── test-matcher.mjs             # Automated file/contract integrity check
│   └── test-ui-cleanup.mjs          # Role-based navigation, route guard & i18n persistence tests
├── src/
│   ├── app/
│   │   ├── globals.css              # Orangish-white (#FFF9F2) & saffron theme + print rules
│   │   ├── layout.tsx               # Root shell with AuthProvider, LanguageProvider, Navbar & Footer
│   │   ├── page.tsx                 # Overview landing page (renders HomeClient)
│   │   ├── login/page.tsx           # Dedicated Mobile OTP sign-in page (Worker / MSME / DIC Kiosk)
│   │   ├── demo/page.tsx            # Interactive role switcher & quick walkthrough hub
│   │   ├── msme/                    # MSME Employer Portal + role-guarded layout.tsx
│   │   ├── worker/                  # Worker Mobile PWA + role-guarded layout.tsx
│   │   ├── kiosk/                   # Assisted DIC / ITI Kiosk Operator portal + layout.tsx
│   │   ├── dic/                     # DIC District Employment Analytics & Verification Queue + layout.tsx
│   │   ├── onboard/page.tsx         # Blank-start worker & MSME onboarding with ID upload & prior work
│   │   ├── passport/[id]/page.tsx   # Portable Skill Passport page (renders PassportClient)
│   │   └── api/
│   │       ├── health/route.ts      # GET health check endpoint
│   │       ├── auth/otp/route.ts    # GET/POST/DELETE Mobile OTP Auth & signed session cookie
│   │       ├── billing/route.ts     # GET/PATCH ₹99-₹199 pay-per-hire invoices & UPI payment
│   │       ├── notifications/route.ts # GET/POST WhatsApp Cloud API & SMS alert dispatch logs
│   │       ├── clusters/route.ts    # GET cluster metadata
│   │       ├── msmes/route.ts       # GET / POST / PATCH MSME profiles & Udyam verification
│   │       ├── workers/route.ts     # GET / POST / PATCH workers, ID docs, verification & calendar slots
│   │       ├── jobs/route.ts        # GET / POST short-term MSME job requirements
│   │       ├── jobs/[id]/match/route.ts # GET ranked worker matches via matching engine
│   │       ├── agreements/route.ts  # GET / POST bilingual work agreements + auto-billing + WhatsApp log
│   │       ├── agreements/[id]/route.ts # PATCH OTP signature & completion ratings
│   │       ├── passport/[id]/route.ts   # GET passport data + generated QR Data URL
│   │       └── analytics/route.ts   # GET aggregated district/cluster/trade KPIs + integration status
│   ├── components/
│   │   ├── AuthProvider.tsx         # Client auth state & session synchronization
│   │   ├── LanguageProvider.tsx     # Global EN/BN/HI translation state & persistence
│   │   ├── LanguageSwitcher.tsx     # Header language selector
│   │   ├── Navbar.tsx               # Role-aware navigation bar + OTP Login button
│   │   ├── Footer.tsx               # Localized footer
│   │   ├── HomeClient.tsx           # Localized landing page view
│   │   ├── PassportClient.tsx       # Localized Skill Passport view
│   │   ├── DemoClient.tsx           # Role demo launcher view
│   │   ├── OtpAuthModal.tsx         # Mobile OTP login modal (Worker / MSME / DIC Kiosk)
│   │   ├── ClusterMap.tsx           # Leaflet + OpenStreetMap interactive radius & marker map
│   │   ├── AgreementModal.tsx       # Bilingual work order modal with voice read-aloud & OTP sign-off
│   │   ├── PassportPrintButton.tsx  # Print / Save PDF button for Skill Passport cards
│   │   └── PwaRegister.tsx          # Registers /sw.js on client load
│   └── lib/
│       ├── types.ts                 # Shared TypeScript interfaces for all entities
│       ├── auth.ts                  # HMAC-signed session tokens & Supabase Phone OTP hook
│       ├── server-auth.ts           # Server-side cookie session lookup & route guards
│       ├── navigation.ts            # Role-based navigation map & access rules
│       ├── language-storage.ts      # Persists chosen UI language across sessions
│       ├── translations/            # Unified EN/BN/HI UI translation packs & schema
│       ├── notifications.ts         # WhatsApp Cloud API & sandbox alert dispatcher
│       ├── offline-queue.ts         # Client offline mutation queue with auto-sync on reconnect
│       ├── voice.ts                 # Web Audio chime + state/dialect voice script generator
│       ├── geo.ts                   # Client-safe Haversine distance & date-range utilities
│       ├── i18n.ts                  # Regional packs (en/bn/hi) & state language enforcement
│       ├── matching.ts              # Subprocess bridge to matcher.py + deterministic TS fallback
│       └── db.ts                    # SQLite initialization (/tmp serverless fallback), seeding & CRUD
├── next.config.mjs                  # Next.js config with @/ alias resolution
├── postcss.config.mjs               # Tailwind CSS v4 PostCSS plugin
├── tsconfig.json                    # TypeScript configuration
└── package.json                     # Dependencies and npm scripts
```

---

## 4. Detailed Module Walkthrough

### A. Overview & Landing Portal (`/`) — `src/app/page.tsx` & `HomeClient.tsx`
- Displays live platform KPIs directly from the database (verified workers, Udyam-verified MSMEs, average vacancy fill time, and total worker earnings facilitated), regional cluster cards (Howrah, Bhagalpur, Adityapur), trust architecture, and freemium pricing (`₹0` job posting, `₹99–₹199` per confirmed hire).

### B. Role-Based Login (`/login`), Demo Launcher (`/demo`) & Guards
- Users sign in via Mobile OTP (`/login` or top-bar `OTPLogin` modal) as **Worker**, **MSME**, or **DIC Kiosk** (`src/lib/navigation.ts` + `src/lib/server-auth.ts`).
- Navigation tabs adapt to the signed-in role, and guarded layouts protect `/msme`, `/worker`, `/kiosk`, and `/dic`.

### C. MSME Employer Portal (`/msme`) — `src/app/msme/page.tsx`
- **Enterprise Profile & Verification:** Switch between MSMEs across WB, Bihar, and Jharkhand with Udyam Registration & GST badges.
- **State-Specific Bilingual Toggle:** Automatically restricts the portal toggle to **Bengali / English** (WB) or **Hindi / English** (Bihar & Jharkhand).
- **Post Requirement & OpenStreetMap Cluster View:** Publish short-term batch jobs (`2–15 km` radius) and inspect matched candidates on Leaflet OpenStreetMap (`ClusterMap.tsx`) with a 4-part score breakdown.
- **₹99–₹199 Facilitation Fee Billing Ledger:** Automatically generates nominal placement invoices (`₹99` for 1–7 days, `₹149` for 8–14 days, `₹199` for Master/15+ days) when agreements activate, with one-click UPI/Razorpay payment receipts.
- **WhatsApp / SMS Alert Outbox:** Live dispatch log showing every regional-language alert sent to workers.

### D. Worker Mobile PWA (`/worker`) — `src/app/worker/page.tsx`
- **Offline-Tolerant PWA + Offline Sync Queue:** Caches static assets via `public/sw.js` and queues availability updates or job accepts locally (`src/lib/offline-queue.ts`) whenever offline (including an interactive **Offline Demo** toggle), syncing automatically once reconnected.
- **Regional UI & Dialect Voice Guide:** Switches UI between **Bengali & English** (WB) or **Hindi & English** (Bihar & Jharkhand), plus optional Maithili/Bhojpuri (Bihar) and Nagpuri/Santali (Jharkhand) voice prompts with a Web Audio chime (`src/lib/voice.ts`).
- **Instant Hyperlocal Alerts & One-Tap Accept:** Lists nearby open jobs within commuting distance with **One-Tap Accept** and real-time 14-day availability calendar toggling.

### E. Assisted DIC / ITI Kiosk Desk (`/kiosk`) — `src/app/kiosk/page.tsx`
- Dedicated helpdesk screen for field volunteers and ITI/DIC operators assisting workers without smartphones: blank-start 1-minute Aadhaar-checked registration, printable QR Skill Passport card link, and assisted shift confirmation.

### F. Bilingual Digital Work Agreements (`src/components/AgreementModal.tsx`)
- Displays dual-language contract terms (English + Bengali or English + Hindi), employer Udyam ID, worker Passport ID, duration, daily wage, and total contract value, with voice read-aloud, OTP confirmation (`123456` demo), and two-way post-completion ratings.

### G. Portable Skill Passport (`/passport/[id]`) — `src/app/passport/[id]/page.tsx` & `PassportClient.tsx`
- Lookup by worker ID or Passport Code (`KS-WB-2026-0101`).
- Displays SHA-256 integrity seal, locally generated QR verification code, masked ID proof verification (`Aadhaar` / `e-Shram`), uploaded certificate scan preview, documented pre-Karmajeevi prior work experience, completed Karmajeevi contract logs, OTP-authenticated employer endorsements, and a Print/Save PDF Card button.

### H. DIC Analytics (`/dic`) & Onboarding (`/onboard`)
- `/dic`: Tracks cluster KPIs, trade supply/demand breakdowns, facilitation revenue, and approves pending workers/MSMEs (with ID/document inspection).
- `/onboard`: Blank-start self-serve or assisted registration with ID proof type/last-4 check, image upload for ID/ITI certificate scans, and a dynamic prior-employer repeater.

---

## 5. Multi-Factor Matching Engine

The matching engine (`matching-engine/matcher.py` and `src/lib/matching.ts`) filters out unverified workers (unless `includeUnverified=true`) and workers outside the job's `radiusKm` (`2–15 km`), then scores eligible candidates out of **100 points**:

1. **Skill & Competency Score (0–40 pts):** Trade match (`+20` exact / `+10` overlap) + skill-tag overlap (`0–15` pts) + experience tier compatibility (`+5` / `+2`).
2. **Hyperlocal Proximity Score (0–25 pts):** Haversine distance (`(1 - distKm / radiusKm) * 20 + 5`).
3. **Real-Time Calendar Availability Score (0–25 pts):** `(freeDays / totalDays) * 25`, with a `0.65x` penalty if date conflicts exist.
4. **Trust & Passport History Score (0–10 pts):** `(trustRating / 5) * 7 + min(completedJobsCount, 6) * 0.5`.

---

## 6. Database Layer & Cloud Integrations

- **Zero-Config Local & Serverless Runtime:** Uses Node.js built-in `node:sqlite` (`data/kaajsetu.db` locally, with automatic `/tmp/kaajsetu-data` fallback on read-only platforms like Vercel), sandbox OTP/WhatsApp/UPI adapters, and TypeScript matcher fallback.
- **Production Cloud Drop-In (`.env.example` + `database/schema.sql`):** Supports connecting PostgreSQL (`DATABASE_URL`), Supabase Phone OTP (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`), Meta WhatsApp Cloud API (`WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`), and Razorpay (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`).

---

## 7. API Reference

| Endpoint | Methods | Description |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Lightweight health check for uptime monitors. |
| `/api/auth/otp` | `GET`, `POST`, `DELETE` | Request/verify mobile OTP (Supabase Phone Auth or sandbox) and manage signed session cookie. |
| `/api/clusters` | `GET` | Lists the 3 Eastern Region industrial clusters and trade taxonomies. |
| `/api/msmes` | `GET`, `POST`, `PATCH` | Lists MSMEs, registers a new MSME, or toggles Udyam verification. |
| `/api/workers` | `GET`, `POST`, `PATCH` | Lists/registers workers (with ID check, scan upload, prior work), verifies, or toggles calendar dates. |
| `/api/jobs` | `GET`, `POST` | Lists posted jobs or creates a new short-term requirement. |
| `/api/jobs/[id]/match` | `GET` | Runs the multi-factor matching engine for a job (`?radiusKm=`). |
| `/api/agreements` | `GET`, `POST` | Lists digital work agreements or issues a bilingual work order (logs alert + generates invoice on activation). |
| `/api/agreements/[id]` | `PATCH` | Signs pending agreement via OTP or completes active agreement with mutual ratings & Passport log. |
| `/api/billing` | `GET`, `PATCH` | Lists `₹99–₹199` facilitation invoices and settles payments via UPI/Razorpay. |
| `/api/notifications` | `GET`, `POST` | Reads or dispatches WhatsApp/SMS alerts (`live_api` or `sandbox_simulated`). |
| `/api/passport/[id]` | `GET` | Returns worker profile, credentials, work logs, verification URL, and QR Data URL. |
| `/api/analytics` | `GET` | Returns district/cluster/trade analytics, facilitation revenue, and system integration status. |

---

## 8. Revenue Model & District KPIs

- **MSME Freemium / Pay-Per-Successful-Hire:** Free job posting (`₹0`) with `₹99–₹199` facilitation fee per confirmed placement.
- **Worker Access:** Completely free for skilled workers (mobile PWA, QR Skill Passport, and digital agreements).
- **Institutional Licensing:** Annual analytics dashboards for District Industries Centres (DICs), MSME associations, and CSR skill programs.

---

## 9. Local Setup, Verification & Demo Walkthrough

```bash
npm install
npm run typecheck
npm run test:matcher
node scripts/test-ui-cleanup.mjs
npm run build
npm run dev
```

Open `http://localhost:3000` in your browser. Use **OTP Login** (`/login` or top bar, demo OTP `123456` or the generated OTP shown on screen) to sign in as a **Worker**, **MSME Owner**, or **DIC Kiosk Operator**, or use `/demo` to explore `/msme`, `/worker`, `/kiosk`, `/passport/KS-WB-2026-0101`, `/dic`, and `/onboard`.
