-- KarmaReturns PostgreSQL / Supabase Production Schema
-- Supports hyperlocal MSME-worker matching across Eastern Indian industrial clusters
-- (Howrah Light Engineering, Bhagalpur Silk & MSME, Adityapur Industrial Area)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE clusters (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  primary_language TEXT NOT NULL CHECK (primary_language IN ('bn', 'hi', 'en')),
  center_lat DOUBLE PRECISION NOT NULL,
  center_lng DOUBLE PRECISION NOT NULL,
  dic_office_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE msmes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  udyam_id TEXT UNIQUE NOT NULL,
  gst_number TEXT,
  cluster_id TEXT NOT NULL REFERENCES clusters(id),
  trade_sector TEXT NOT NULL,
  address TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  contact_phone TEXT NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  verified_by TEXT,
  trust_rating NUMERIC(3,2) DEFAULT 4.50,
  total_hires INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE workers (
  id TEXT PRIMARY KEY,
  passport_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  cluster_id TEXT NOT NULL REFERENCES clusters(id),
  preferred_language TEXT NOT NULL DEFAULT 'bn' CHECK (preferred_language IN ('en', 'bn', 'hi')),
  primary_trade TEXT NOT NULL,
  skills_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience_years INTEGER NOT NULL DEFAULT 1,
  experience_tier TEXT NOT NULL CHECK (experience_tier IN ('Helper', 'Skilled', 'Senior', 'Master')),
  daily_rate_inr INTEGER NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  locality TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'flagged')),
  verification_source TEXT NOT NULL,
  iti_certificate_id TEXT,
  nsdc_sector_skill TEXT,
  id_proof_type TEXT,
  id_proof_last4 TEXT,
  id_doc_preview TEXT,
  prior_experiences_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  trust_rating NUMERIC(3,2) DEFAULT 4.60,
  completed_jobs_count INTEGER DEFAULT 0,
  total_earnings_inr INTEGER DEFAULT 0,
  passport_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE worker_availability (
  id SERIAL PRIMARY KEY,
  worker_id TEXT NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
  avail_date DATE NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (worker_id, avail_date)
);

CREATE TABLE jobs (
  id TEXT PRIMARY KEY,
  msme_id TEXT NOT NULL REFERENCES msmes(id),
  cluster_id TEXT NOT NULL REFERENCES clusters(id),
  title TEXT NOT NULL,
  required_trade TEXT NOT NULL,
  required_skills_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience_tier TEXT NOT NULL,
  workers_needed INTEGER NOT NULL DEFAULT 1,
  workers_hired INTEGER NOT NULL DEFAULT 0,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  duration_days INTEGER NOT NULL,
  daily_wage_inr INTEGER NOT NULL,
  radius_km INTEGER NOT NULL DEFAULT 10,
  scope_en TEXT NOT NULL,
  scope_local TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'matched', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  filled_at TIMESTAMPTZ
);

CREATE TABLE work_agreements (
  id TEXT PRIMARY KEY,
  agreement_code TEXT UNIQUE NOT NULL,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  msme_id TEXT NOT NULL REFERENCES msmes(id),
  worker_id TEXT NOT NULL REFERENCES workers(id),
  language TEXT NOT NULL DEFAULT 'bn',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  duration_days INTEGER NOT NULL,
  daily_wage_inr INTEGER NOT NULL,
  total_wage_inr INTEGER NOT NULL,
  scope_en TEXT NOT NULL,
  scope_local TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_worker_otp'
    CHECK (status IN ('pending_worker_otp', 'active', 'completed', 'disputed')),
  worker_otp_verified BOOLEAN DEFAULT FALSE,
  msme_otp_verified BOOLEAN DEFAULT TRUE,
  worker_signed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  msme_rating_for_worker INTEGER CHECK (msme_rating_for_worker BETWEEN 1 AND 5),
  worker_rating_for_msme INTEGER CHECK (worker_rating_for_msme BETWEEN 1 AND 5),
  employer_endorsement TEXT,
  endorsement_otp_code TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE skill_passport_logs (
  id TEXT PRIMARY KEY,
  worker_id TEXT NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
  agreement_id TEXT REFERENCES work_agreements(id),
  msme_name TEXT NOT NULL,
  trade_role TEXT NOT NULL,
  duration_days INTEGER NOT NULL,
  wage_earned_inr INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  endorsement_text TEXT NOT NULL,
  otp_verified_stamp TEXT NOT NULL,
  record_hash TEXT NOT NULL,
  logged_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE otp_sessions (
  id TEXT PRIMARY KEY,
  phone TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('msme', 'worker', 'dic_kiosk')),
  otp_code TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notification_logs (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'sms', 'kiosk')),
  recipient_phone TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  language TEXT NOT NULL,
  event_type TEXT NOT NULL,
  message_body TEXT NOT NULL,
  delivery_mode TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE billing_invoices (
  id TEXT PRIMARY KEY,
  invoice_code TEXT UNIQUE NOT NULL,
  msme_id TEXT NOT NULL REFERENCES msmes(id),
  agreement_id TEXT NOT NULL REFERENCES work_agreements(id),
  amount_inr INTEGER NOT NULL CHECK (amount_inr BETWEEN 99 AND 199),
  fee_tier_label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  payment_method TEXT,
  transaction_ref TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
