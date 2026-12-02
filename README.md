# KaajSetu — Hyperlocal Workforce Platform for MSMEs & Verified Skilled Workers

**Seva First Innovation Challenge 2026 • Eastern Region (West Bengal, Bihar & Jharkhand)**

KaajSetu bridges Micro, Small, and Medium Enterprises (MSMEs) with verified local skilled workers through hyperlocal proximity matching (2–15 km), real-time calendar availability, bilingual digital work agreements, and tamper-evident Portable Skill Passports.

---

## Key Features Implemented

1. **MSME Employer Portal (`/msme`)**
   - Udyam Registration ID & GST verification badge
   - Short-term job requirement posting (trade category, skill tags, experience tier, duration, daily wage, 2–15 km radius)
   - Interactive OpenStreetMap cluster view (`Leaflet` + Haversine geospatial distance)
   - Multi-factor automated worker matching with transparent score breakdown (Skill /40, Proximity /25, Availability /25, Trust /10)
   - Freemium model transparency (free job posting; ₹99–₹199 facilitation fee per confirmed placement)

2. **Worker Mobile PWA & Regional Language UI (`/worker`)**
   - Offline-tolerant PWA (`manifest.json` + service worker `sw.js`)
   - Regional language switcher: **English**, **বাংলা (Bengali)**, and **हिन्दी (Hindi)**
   - Voice-assisted job & contract audio guide via Web Speech API
   - Hyperlocal instant job alerts with One-Tap Accept
   - Interactive 14-day Real-Time Availability Calendar (Free / Busy slot toggling)

3. **Bilingual Digital Work Agreements & Two-Way Ratings**
   - Bilingual work orders specifying duration, daily/total wages, and work scope
   - OTP confirmation workflow and mutual post-completion employer/worker trust ratings
   - Completion sign-off automatically appends verified logs and OTP-authenticated endorsements to the worker's Skill Passport

4. **Portable Skill Passport (`/passport/[id]`)**
   - Tamper-evident SHA-256 integrity seal and per-log record hashes
   - Locally generated QR verification code (`qrcode`)
   - Verified ITI / NSDC credentials, completed contract logs, and printable PDF card layout

5. **DIC District Employment Analytics & Verification Desk (`/dic`)**
   - Cluster-wise livelihood metrics across **Howrah Light Engineering (WB)**, **Bhagalpur Silk & MSME (Bihar)**, and **Adityapur Industrial Area (Jharkhand)**
   - Live Pilot KPI tracking vs. 20-week targets (Workers onboarded, MSMEs/jobs, fill rate, vacancy fill time, earnings facilitated)
   - ITI/DIC verification queue to approve self-serve workers and Udyam MSMEs

6. **Assisted & Self-Serve Onboarding (`/onboard`)**
   - Register workers via mobile or ITI/DIC helpdesk camps and issue instant Skill Passport IDs
   - Onboard MSMEs with Udyam ID & GST validation

---

## Architecture & Tech Stack

- **Web & PWA**: Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Leaflet + OpenStreetMap
- **Backend API**: Next.js Route Handlers (`Node.js`), built-in `node:sqlite` for zero-setup local persistence + [`database/schema.sql`](./database/schema.sql) for PostgreSQL/Supabase production deployment
- **Matching Engine**: Python multi-factor engine ([`matching-engine/matcher.py`](./matching-engine/matcher.py)) invoked via subprocess when Python is installed, paired with an exact TypeScript parity fallback ([`src/lib/matching.ts`](./src/lib/matching.ts))

---

## Local Setup & Verification

```bash
npm install
npm run typecheck
npm run test:matcher
npm run build
npm run dev
```

Open `http://localhost:3000` in your browser.

### Optional: Run Python Matching Engine Standalone
```bash
python matching-engine/matcher.py --serve 8001
```
