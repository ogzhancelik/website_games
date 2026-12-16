-- Cloudflare D1 schema for Flagsle
-- Create DB: npx wrangler d1 create flagsle-db
-- Apply locally: npx wrangler d1 migrations apply flagsle-db --local
-- Apply remote:  npx wrangler d1 migrations apply flagsle-db --remote

CREATE TABLE IF NOT EXISTS bug_reports (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  category TEXT NOT NULL,
  game TEXT,
  description TEXT NOT NULL,
  email TEXT,
  locale TEXT,
  page_url TEXT,
  viewport TEXT,
  user_agent TEXT
);

CREATE INDEX IF NOT EXISTS idx_bug_reports_created_at ON bug_reports (created_at DESC);

CREATE TABLE IF NOT EXISTS daily_overrides (
  date TEXT PRIMARY KEY,
  wordle_code TEXT,
  chain_start_code TEXT,
  chain_target_code TEXT,
  country_wordle_code TEXT
);
