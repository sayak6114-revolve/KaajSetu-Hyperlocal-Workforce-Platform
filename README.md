# KaajSetu — Hyperlocal Workforce Platform for MSMEs & Verified Skilled Workers

**Seva First Innovation Challenge 2026 • Eastern Region (West Bengal, Bihar & Jharkhand)**

KaajSetu is a full-stack hyperlocal workforce platform that connects Micro, Small, and Medium Enterprises (MSMEs) with verified local skilled workers across industrial clusters in Eastern India. It replaces fragmented word-of-mouth hiring with **2–15 km proximity matching**, **real-time availability calendars**, **state-specific bilingual digital work agreements**, **District Industries Centre (DIC) analytics**, and tamper-evident **Portable Skill Passports**.

---

## Table of Contents

1. [Problem & Solution Overview](#1-problem--solution-overview)
2. [Target Industrial Clusters & Language Policy](#2-target-industrial-clusters--language-policy)
3. [System Architecture & Repository Structure](#3-system-architecture--repository-structure)
4. [Detailed Module Walkthrough](#4-detailed-module-walkthrough)
5. [Multi-Factor Matching Engine](#5-multi-factor-matching-engine)
6. [Database Layer & Seed Data](#6-database-layer--seed-data)
7. [API Reference](#7-api-reference)
8. [Business Model & 20-Week Pilot KPIs](#8-business-model--20-week-pilot-kpis)
9. [Local Setup, Verification & Demo Walkthrough](#9-local-setup-verification--demo-walkthrough)

---

## 1. Problem & Solution Overview

### The Problem
- **MSMEs** frequently struggle to find reliable, verified tradespeople for urgent, short-term, or project-based work (e.g., 5–15 day production batches), taking 5–7 days via informal word-of-mouth.
- **Skilled local workers** (machine operators, lathe/CNC operators, electricians, welders, powerloom operators, dyeing technicians) lack structured access to nearby verified jobs and have no formal way to prove work history without a résumé.
- **Existing national job portals** target salaried urban roles and fail in semi-urban clusters due to unverified credentials, lack of regional language/voice support, and no real-time date availability.

### The KaajSetu Solution
1. **MSME Verification:** Validates enterprises using **Udyam Registration ID** and **GST details** so every posted requirement is genuine.
2. **Assisted & Self-Serve Worker Onboarding:** Registers workers via mobile or local **ITI / DIC helpdesk camps**, issuing a unique Skill Passport ID.
3. **Hyperlocal Multi-Factor Matching:** Ranks verified workers within a **2–15 km daily commute radius** using trade competency, Haversine distance, real-time calendar overlap, and trust scores.
4. **Bilingual Digital Work Agreements & Two-Way Ratings:** Generates clear work orders in English + the state's regional language with OTP confirmation, preventing wage disputes.
5. **Portable Skill Passport:** Auto-updates on job completion with SHA-256 integrity seals, QR verification, and OTP-authenticated employer endorsements.

---

## 2. Target Industrial Clusters & Language Policy

KaajSetu enforces state-appropriate bilingual support across MSME dashboards, worker PWAs, digital work agreements, and onboarding forms:

| Cluster ID | Cluster Name | State / District | Allowed Languages | Dominant Trades | Institutional Anchor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `howrah-eng` | **Howrah Light Engineering Cluster** | West Bengal (Howrah) | **Bengali (`বাংলা`) + English** | Machine Operator, Lathe & CNC Operator, Industrial Electrician, Arc & MIG Welder, Foundry Technician | DIC Howrah & Belur ITI Hub |
| `bhagalpur-silk` | **Bhagalpur Silk & MSME Cluster** | Bihar (Bhagalpur) | **Hindi (`हिन्दी`) + English** | Powerloom Operator, Dyeing & Finishing Tech, Textile Designer, Industrial Electrician | DIC Bhagalpur & Weavers Service Centre |
| `adityapur-auto` | **Adityapur Industrial Area** | Jharkhand (Seraikela-Kharsawan) | **Hindi (`हिन्दी`) + English** | Auto-Component Machinist, Machine Operator, Press & Tool Fitter, Welder | DIC Seraikela-Kharsawan & Adityapur ITI |

> **Language Rule Implementation:** Defined in `src/lib/i18n.ts` (`getAllowedLanguagesForCluster`) and normalized in `src/lib/db.ts`. West Bengal profiles display **Bengali & English** only; Bihar and Jharkhand profiles display **Hindi & English** only.

---

## 3. System Architecture & Repository Structure

The application is built with **Next.js 15 (App Router, TypeScript)**, **Tailwind CSS v4**, **Leaflet + OpenStreetMap**, **Node.js `node:sqlite`** (with a PostgreSQL/Supabase schema provided for cloud deployment), and a **Python multi-factor matching engine** with TypeScript parity fallback.

```text
KaajSetu-Hyperlocal-Workforce-Platform/
├── database/
│   └── schema.sql                   # Production PostgreSQL / Supabase schema
├── matching-engine/
│   └── matcher.py                   # Python multi-factor matching engine (CLI + HTTP mode)
├── public/
│   ├── icon.svg                     # KaajSetu PWA app icon (saffron theme)
│   ├── manifest.json                # Web App Manifest for installable Worker PWA
│   └── sw.js                        # Service Worker for offline-tolerant static/page caching
├── scripts/
│   └── test-matcher.mjs             # Automated file/contract integrity check
├── src/
│   ├── app/
│   │   ├── globals.css              # Orangish-white (#FFF9F2) & saffron theme + print rules
│   │   ├── layout.tsx               # Root shell, PWA registration, Navbar, and Footer
│   │   ├── page.tsx                 # Overview landing page, cluster summary & 4-step walkthrough
│   │   ├── msme/page.tsx            # MSME Employer Portal (post jobs, OSM map, match & contracts)
│   │   ├── worker/page.tsx          # Worker Mobile PWA (regional UI, voice prompts, calendar, OTP)
│   │   ├── passport/[id]/page.tsx   # Portable Skill Passport card with QR code & SHA-256 seal
│   │   ├── dic/page.tsx             # DIC District Employment Analytics & Verification Approval Desk
│   │   ├── onboard/page.tsx         # Assisted (ITI/DIC camp) & self-serve worker/MSME registration
│   │   └── api/
│   │       ├── clusters/route.ts    # GET cluster metadata
│   │       ├── msmes/route.ts       # GET / POST / PATCH MSME profiles & Udyam verification
│   │       ├── workers/route.ts     # GET / POST / PATCH workers, verification & availability dates
│   │       ├── jobs/route.ts        # GET / POST short-term MSME job requirements
│   │       ├── jobs/[id]/match/route.ts # GET ranked worker matches via matching engine
│   │       ├── agreements/route.ts  # GET / POST bilingual work agreements
│   │       ├── agreements/[id]/route.ts # PATCH OTP signature & completion ratings
│   │       ├── passport/[id]/route.ts   # GET passport data + generated QR Data URL
│   │       └── analytics/route.ts   # GET aggregated district/cluster/trade KPIs
│   ├── components/
│   │   ├── Navbar.tsx               # Responsive navigation bar across all 6 views
│   │   ├── ClusterMap.tsx           # Leaflet + OpenStreetMap interactive radius & marker map
│   │   ├── AgreementModal.tsx       # Bilingual work order modal with voice read-aloud & OTP sign-off
│   │   ├── PassportPrintButton.tsx  # Print / Save PDF button for Skill Passport cards
│   │   └── PwaRegister.tsx          # Registers /sw.js on client load
│   └── lib/
│       ├── types.ts                 # Shared TypeScript interfaces for all entities
│       ├── geo.ts                   # Client-safe Haversine distance & date-range utilities
│       ├── i18n.ts                  # Regional packs (en/bn/hi), voice summary builder & state rules
│       ├── matching.ts              # Subprocess bridge to matcher.py + deterministic TS fallback
│       └── db.ts                    # SQLite initialization, realistic cluster seeding & CRUD queries
├── next.config.mjs                  # Next.js config with @/ alias resolution
├── postcss.config.mjs               # Tailwind CSS v4 PostCSS plugin
├── tsconfig.json                    # TypeScript configuration
└── package.json                     # Dependencies and npm scripts
```

---

## 4. Detailed Module Walkthrough

### A. Overview & Landing Portal (`/`) — `src/app/page.tsx`
- Displays live platform KPIs directly from the database (verified workers, Udyam-verified MSMEs, average vacancy fill time, and total worker earnings facilitated).
- Provides a 4-step walkthrough matching the end-to-end MVP demonstration flow, regional cluster cards (Howrah, Bhagalpur, Adityapur), and freemium sustainability metrics (`₹0` job posting, `₹99–₹199` per confirmed hire).

### B. MSME Employer Portal (`/msme`) — `src/app/msme/page.tsx`
- **Enterprise Profile & Verification:** Switch between seeded or newly registered MSMEs across WB, Bihar, and Jharkhand with Udyam Registration & GST badges.
- **State-Specific Bilingual Toggle:** Automatically restricts the portal toggle to **Bengali / English** (for West Bengal MSMEs) or **Hindi / English** (for Bihar and Jharkhand MSMEs).
- **Post Requirement Form:** Publish short-term batch jobs with required trade, skill tags, experience tier (`Helper`, `Skilled`, `Senior`, `Master`), headcount, date window, daily wage (`₹`), commute radius (`2–15 km`), and work scope.
- **OpenStreetMap Cluster Map (`src/components/ClusterMap.tsx`):** Renders the MSME location, the dynamic `2–15 km` search circle, and color-coded worker pins (free vs. partial date conflict) using Leaflet + OpenStreetMap tiles (with an offline indicator if map tiles are unreachable).
- **Candidate Matching & Work Order Issuance:** Displays each matched worker's percentage score, 4-part breakdown, matched skills, calendar availability, Skill Passport link, and **Issue Work Order** button.

### C. Worker Mobile PWA (`/worker`) — `src/app/worker/page.tsx`
- **Offline-Tolerant PWA:** Backed by `public/manifest.json` and `public/sw.js` for low-bandwidth semi-urban networks.
- **Regional UI & Voice Guide:** Switches UI strings and Web Speech API (`speechSynthesis`) read-aloud prompts between **Bengali & English** (WB) or **Hindi & English** (Bihar & Jharkhand).
- **Instant Hyperlocal Alerts & One-Tap Accept:** Lists nearby open jobs within commuting distance, showing daily wage, duration, total contract value, and a **One-Tap Accept** button that creates and activates a digital work agreement while reserving the worker's calendar dates.
- **Real-Time Availability Calendar:** Interactive 14-day grid where tapping any date toggles `Free` / `Busy` via `PATCH /api/workers`, immediately updating future MSME match results.

### D. Bilingual Digital Work Agreements (`src/components/AgreementModal.tsx`)
- Displays dual-language contract terms (English + Bengali or English + Hindi), employer Udyam ID, worker Passport ID, duration, daily wage, and total contract value.
- **OTP Confirmation Flow:** Workers confirm pending contracts via 4–6 digit OTP verification (demo OTP: `123456`).
- **Completion Sign-Off & Two-Way Ratings:** Upon contract completion, MSMEs rate the worker (`1–5` stars) and submit an OTP-authenticated endorsement, while workers rate the MSME (`1–5` stars). Completing an agreement automatically increments the worker's completed job count, earnings, trust score, and appends a hashed log to their Skill Passport.

### E. Portable Skill Passport (`/passport/[id]`) — `src/app/passport/[id]/page.tsx`
- Lookup by worker ID (`wrk-101`) or Passport Code (`KS-WB-2026-0101`).
- **Tamper-Evident Verification:** Computes a SHA-256 integrity seal (`passportHash`) across worker identity, credentials, job count, and earnings, plus per-contract SHA-256 `recordHash` values.
- **QR Verification Code:** Generated server-side via `qrcode` pointing to the passport's verification URL.
- **Verified Credentials & History:** Lists ITI Certificate IDs, NSDC Sector Skill levels, DIC/ITI verification authority, competency tags, completed work logs, employer endorsements, and a **Print / Save PDF Card** button.

### F. DIC District Employment Analytics & Verification Desk (`/dic`) — `src/app/dic/page.tsx`
- Designed for District Industries Centres (DICs), ITIs, and skill missions.
- **Cluster Filter & Pilot KPIs:** Tracks Verified Workers, Active MSMEs & Jobs, Job Match Fill Rate (`%`), Average Vacancy Fill Time (`hours`), and Total Earnings Facilitated (`₹`) against 20-week pilot targets.
- **Cluster & Trade Breakdown Tables:** Compares verified worker supply vs. open MSME demand and average daily wages per trade.
- **Live Verification Queues:** Lets DIC/ITI coordinators approve pending self-serve workers (e.g., *Pradip Karmakar*) and pending MSMEs (e.g., *Dasgupta Electrical & Switchgear*) with one click.

### G. Assisted & Self-Serve Onboarding (`/onboard`) — `src/app/onboard/page.tsx`
- Supports both **Worker Onboarding** (mobile self-serve or assisted ITI/DIC camp desk, generating a new Portable Skill Passport immediately) and **MSME Udyam Registration** (validating `UDYAM-XX-00-0000000` format).

---

## 5. Multi-Factor Matching Engine

The matching engine (`matching-engine/matcher.py` and `src/lib/matching.ts`) filters out unverified workers (unless `includeUnverified=true`) and workers outside the job's `radiusKm` (`2–15 km`), then scores eligible candidates out of **100 points**:

1. **Skill & Competency Score (0–40 pts):**
   - Exact/partial trade match (`+20` pts exact, `+10` pts skill overlap)
   - Required skill-tag overlap ratio (`0–15` pts)
   - Experience tier compatibility (`Helper < Skilled < Senior < Master`: `+5` pts if met, `+2` pts otherwise)
2. **Hyperlocal Proximity Score (0–25 pts):**
   - Calculated via Haversine great-circle distance (`distKm`) between MSME and worker coordinates:
   - `(1 - distKm / radiusKm) * 20 + 5`
3. **Real-Time Calendar Availability Score (0–25 pts):**
   - Intersects all dates in `[startDate, endDate]` against the worker's `unavailableDates`:
   - `(freeDays / totalDays) * 25`
   - Workers with date conflicts receive a `0.65x` total score penalty and are ranked below 100% available workers.
4. **Trust & Passport History Score (0–10 pts):**
   - `(trustRating / 5) * 7 + min(completedJobsCount, 6) * 0.5`

### Execution Strategy
`src/lib/matching.ts` attempts to execute `matching-engine/matcher.py` via subprocess (`python` / `py` on Windows, `python3` / `python` on Linux/macOS). If Python is not installed on the host, it seamlessly falls back to the identical deterministic TypeScript implementation (`kaajsetu-matcher-ts-parity`).

You can also run the Python engine standalone as a local HTTP microservice:
```bash
python matching-engine/matcher.py --serve 8001
```

---

## 6. Database Layer & Seed Data

- **Local Runtime (`src/lib/db.ts`):** Uses Node.js built-in `node:sqlite` (`DatabaseSync`) storing data in `data/kaajsetu.db` (ignored by git). No external database installation is required to run locally.
- **Production Schema (`database/schema.sql`):** Full PostgreSQL / Supabase relational schema covering `clusters`, `msmes`, `workers`, `worker_availability`, `jobs`, `work_agreements`, and `skill_passport_logs`.
- **Pre-Seeded Demo Data:** Includes 5 MSMEs (4 verified, 1 pending DIC approval), 9 workers across Howrah, Bhagalpur, and Adityapur (8 verified, 1 pending ITI check, including a worker with intentional calendar conflicts to demonstrate conflict detection), 5 jobs, 3 work agreements (active and completed), and 5 Skill Passport endorsement logs.

---

## 7. API Reference

| Endpoint | Methods | Description |
| :--- | :--- | :--- |
| `/api/clusters` | `GET` | Lists the 3 Eastern Region industrial clusters and trade taxonomies. |
| `/api/msmes` | `GET`, `POST`, `PATCH` | Lists MSMEs (optional `?clusterId=`), registers a new MSME, or toggles Udyam verification. |
| `/api/workers` | `GET`, `POST`, `PATCH` | Lists workers, registers a worker (self-serve or ITI/DIC assisted), toggles calendar availability (`action: "toggle_availability"`), or verifies credentials (`action: "verify"`). |
| `/api/jobs` | `GET`, `POST` | Lists posted jobs with MSME coordinates/verification info, or creates a new requirement. |
| `/api/jobs/[id]/match` | `GET` | Runs the multi-factor matching engine for a job (supports `?radiusKm=` and `?includeUnverified=true`). |
| `/api/agreements` | `GET`, `POST` | Lists digital work agreements (`?workerId=`, `?msmeId=`) or issues a bilingual work order. |
| `/api/agreements/[id]` | `PATCH` | Signs a pending agreement via OTP (`action: "sign"`) or completes an active agreement with ratings & endorsement (`action: "complete"`), auto-updating the Skill Passport. |
| `/api/passport/[id]` | `GET` | Returns worker profile, cluster info, passport work logs, verification URL, and generated QR Data URL. |
| `/api/analytics` | `GET` | Returns district/cluster/trade analytics and pilot KPI comparison (`?clusterId=`). |

---

## 8. Business Model & 20-Week Pilot KPIs

### Revenue & Sustainability Model
- **MSME Freemium / Pay-Per-Successful-Hire:** Free job posting (`₹0` upfront SaaS fees) with a nominal `₹99–₹199` facilitation fee per confirmed worker placement.
- **Institutional Licensing:** Annual analytics dashboards for District Industries Centres (DICs), cluster MSME associations, and CSR livelihood programs.
- **Estimated 20-Week Pilot Budget:** `₹55,000` (Cloud/Maps/SMS `₹18,000`, Localization/Dev `₹12,000`, Cluster Onboarding & Verification Drives `₹25,000`).

### 20-Week Pilot Target Metrics (Tracked Live in `/dic`)
| Metric | 20-Week Target |
| :--- | :--- |
| Verified Workers Onboarded | `50–100 workers` |
| Active MSMEs & Jobs Posted | `20 MSMEs / 60+ jobs` |
| Successful Job Matches | `≥ 75% fill rate` |
| Average Vacancy Fill Time | `< 48 hours` |
| Direct Worker Earnings Facilitated | `₹4,50,000+ total` |

---

## 9. Local Setup, Verification & Demo Walkthrough

### Prerequisites
- **Node.js 22.5+ or 24+** (uses built-in `node:sqlite`)
- **npm**
- *(Optional)* **Python 3.10+** to run `matching-engine/matcher.py` via subprocess

### Install & Run
```bash
npm install
npm run typecheck
npm run test:matcher
npm run build
npm run dev
```

Open `http://localhost:3000` in your browser.

### Suggested End-to-End Demo Walkthrough
1. **MSME Flow (`/msme`):** Select **Maa Tara Engineering & Foundry Works** (Howrah), view the 10-day Machine Operator batch, adjust the `2–15 km` radius slider to watch the OpenStreetMap pins and scores update, notice *Anirban Chatterjee* flagged for a partial calendar conflict, and click **Issue Work Order** for *Subhajit Mondal*.
2. **Worker PWA Flow (`/worker`):** Switch between **Subhajit Mondal** (`বাংলা / English` in WB) and **Md. Arif Ansari** or **Bikash Mahato** (`हिन्दी / English` in Bihar/Jharkhand). Click **Listen (Voice Guide)** on a nearby job, toggle a date on the 14-day availability calendar, and confirm a pending work agreement with demo OTP `123456`.
3. **Completion & Passport Auto-Update (`/msme` → `/passport/KS-WB-2026-0101`):** Sign off an active agreement in the MSME Portal with a 5-star rating and endorsement, then refresh `/passport/KS-WB-2026-0101` to see the updated earnings, completed contract count, new SHA-256 hash, and QR-verified endorsement log.
4. **DIC Verification (`/dic`):** Approve pending worker *Pradip Karmakar* and pending MSME *Dasgupta Electrical & Switchgear* in the DIC Verification Queue and inspect updated cluster KPIs.
