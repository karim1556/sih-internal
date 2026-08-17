-- ==============================================================================
-- RAILMIND AI — Supabase PostgreSQL Database Schema
-- Run this in your Supabase Dashboard SQL Editor (https://supabase.com/dashboard)
-- ==============================================================================

-- 1. Create trains table
CREATE TABLE IF NOT EXISTS public.trains (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  direction TEXT NOT NULL DEFAULT 'UP',
  max_speed INTEGER NOT NULL DEFAULT 120,
  current_speed DOUBLE PRECISION NOT NULL DEFAULT 80.0,
  priority_weight DOUBLE PRECISION NOT NULL DEFAULT 0.5,
  position_km DOUBLE PRECISION NOT NULL DEFAULT 0.0,
  status TEXT NOT NULL DEFAULT 'RUNNING',
  delay_min DOUBLE PRECISION NOT NULL DEFAULT 0.0,
  held_in_loop BOOLEAN NOT NULL DEFAULT FALSE,
  current_block TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create line_blocks table
CREATE TABLE IF NOT EXISTS public.line_blocks (
  id TEXT PRIMARY KEY,
  section_id TEXT NOT NULL,
  block_type TEXT NOT NULL,
  duration_min INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create audit_logs table
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  source TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'APPLIED'
);

-- 4. Create kpi_metrics table
CREATE TABLE IF NOT EXISTS public.kpi_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  throughput_hr DOUBLE PRECISION NOT NULL,
  avg_delay_min DOUBLE PRECISION NOT NULL,
  punctuality_pct DOUBLE PRECISION NOT NULL,
  headway_safe_pct DOUBLE PRECISION NOT NULL
);

-- 5. Create user_profiles table (RBAC Authentication)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'PASSENGER',
  assigned_station TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) & Public Policies
ALTER TABLE public.trains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.line_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kpi_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read and write access to trains" ON public.trains;
DROP POLICY IF EXISTS "Allow public read and write access to line_blocks" ON public.line_blocks;
DROP POLICY IF EXISTS "Allow public read and write access to audit_logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Allow public read and write access to kpi_metrics" ON public.kpi_metrics;
DROP POLICY IF EXISTS "Allow public read and write access to user_profiles" ON public.user_profiles;

CREATE POLICY "Allow public read and write access to trains" ON public.trains FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read and write access to line_blocks" ON public.line_blocks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read and write access to audit_logs" ON public.audit_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read and write access to kpi_metrics" ON public.kpi_metrics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read and write access to user_profiles" ON public.user_profiles FOR ALL USING (true) WITH CHECK (true);

-- Seed Initial User Profiles
INSERT INTO public.user_profiles (id, email, password, full_name, role, assigned_station)
VALUES
  ('usr-001', 'controller@railways.gov.in', 'railmind123', 'Chief Section Controller', 'SECTION_CONTROLLER', NULL),
  ('usr-002', 'sm.aligarh@railways.gov.in', 'aligarh123', 'SM Aligarh (ALJN)', 'STATION_MASTER', 'ALJN'),
  ('usr-003', 'sm.tundla@railways.gov.in', 'tundla123', 'SM Tundla (TDL)', 'STATION_MASTER', 'TDL'),
  ('usr-004', 'sm.kanpur@railways.gov.in', 'kanpur123', 'SM Kanpur Central (CNB)', 'STATION_MASTER', 'CNB'),
  ('usr-005', 'passenger@gmail.com', 'passenger123', 'Railway Passenger', 'PASSENGER', NULL)
ON CONFLICT (id) DO NOTHING;

-- Seed Initial Train Fleet
INSERT INTO public.trains (id, name, type, direction, max_speed, current_speed, priority_weight, position_km, status, delay_min, held_in_loop, current_block)
VALUES 
  ('TR-101', 'Vande Bharat Express', 'Vande Bharat', 'UP', 160, 140.0, 1.0, 0.5, 'RUNNING', 0.0, false, 'GZB-ALJN'),
  ('TR-102', 'Howrah Rajdhani Express', 'Rajdhani', 'UP', 130, 120.0, 0.9, 12.0, 'RUNNING', 1.2, false, 'GZB-ALJN'),
  ('TR-103', 'Kashi Vishwanath Express', 'Superfast', 'UP', 110, 95.0, 0.75, 28.0, 'RUNNING', 4.5, false, 'ALJN-TDL'),
  ('TR-104', 'BOXN Coal Freight Rake', 'Goods', 'UP', 75, 55.0, 0.3, 34.2, 'RUNNING', 14.8, true, 'ALJN-LOOP-1'),
  ('TR-105', 'Jhansi Passenger Local', 'Passenger', 'DOWN', 90, 70.0, 0.5, 62.0, 'RUNNING', 2.0, false, 'TDL-FZD')
ON CONFLICT (id) DO UPDATE SET updated_at = NOW();

-- Seed Initial Audit Entry
INSERT INTO public.audit_logs (source, action, details, status)
VALUES ('SYSTEM', 'SUPABASE_INIT', 'RAILMIND AI Supabase Cloud Database initialized successfully', 'INFO');

