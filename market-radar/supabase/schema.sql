-- Market Radar — Supabase schema
-- Run this in the Supabase SQL editor before first use

CREATE TABLE IF NOT EXISTS daily_analyses (
  id               UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  date             DATE        NOT NULL,
  ticker           VARCHAR(10) NOT NULL,
  company_name     TEXT,
  current_price    NUMERIC(14, 4),
  price_change_pct NUMERIC(8, 4),
  market_cap       NUMERIC(20, 2),
  sector           TEXT,
  why_surfaced     TEXT,
  bull_case        TEXT,
  bear_case        TEXT,
  confidence_score INTEGER     CHECK (confidence_score BETWEEN 1 AND 100),
  label            VARCHAR(10) CHECK (label IN ('research', 'watch', 'avoid')),
  total_score      NUMERIC(6, 2),
  news_count       INTEGER     DEFAULT 0,
  created_at       TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE (date, ticker)
);

-- Index for fast daily lookups
CREATE INDEX IF NOT EXISTS daily_analyses_date_idx
  ON daily_analyses (date DESC);

-- Index for sorting by confidence
CREATE INDEX IF NOT EXISTS daily_analyses_confidence_idx
  ON daily_analyses (confidence_score DESC);

-- Row Level Security (optional but recommended for public deployments)
ALTER TABLE daily_analyses ENABLE ROW LEVEL SECURITY;

-- Allow anonymous reads (market data is public)
CREATE POLICY "public_read" ON daily_analyses
  FOR SELECT USING (true);

-- Only service role can write (API route uses service role key)
CREATE POLICY "service_write" ON daily_analyses
  FOR ALL USING (auth.role() = 'service_role');
