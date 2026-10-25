-- ==============================================================================
-- Trust Trio Admin Panel — Migration 05: Team RBAC & Immutable Audit Trail
-- Architecture: Role-Based Access Control + Write-Once Append-Only Audit Logging
-- ==============================================================================

-- 1. Create Team Profiles Table
CREATE TABLE IF NOT EXISTS public.team_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  department TEXT NOT NULL DEFAULT 'Advisory',
  role TEXT NOT NULL DEFAULT 'operations_staff' CHECK (
    role IN ('super_admin', 'finance_manager', 'operations_staff', 'auditor_viewer')
  ),
  status TEXT NOT NULL DEFAULT 'active' CHECK (
    status IN ('active', 'invited', 'suspended')
  ),
  avatar_url TEXT,
  last_sign_in_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger for updated_at
CREATE TRIGGER update_team_profiles_modtime
BEFORE UPDATE ON public.team_profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.team_profiles ENABLE ROW LEVEL SECURITY;

-- Security Definer Functions for RBAC Checks
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.team_profiles
  WHERE user_id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role = 'super_admin' FROM public.team_profiles WHERE user_id = auth.uid() LIMIT 1),
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.has_finance_access()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role IN ('super_admin', 'finance_manager') FROM public.team_profiles WHERE user_id = auth.uid() LIMIT 1),
    false
  );
$$;

-- RLS Policies for Team Profiles
-- All authenticated staff can view the team roster
CREATE POLICY "Team profiles viewable by authenticated staff"
ON public.team_profiles
FOR SELECT
TO authenticated
USING (true);

-- Only super_admins can insert new team members
CREATE POLICY "Team profiles insertable only by super_admin"
ON public.team_profiles
FOR INSERT
TO authenticated
WITH CHECK (public.is_super_admin());

-- Only super_admins can update team profiles
CREATE POLICY "Team profiles updatable only by super_admin"
ON public.team_profiles
FOR UPDATE
TO authenticated
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

-- Only super_admins can delete/deactivate team profiles
CREATE POLICY "Team profiles deletable only by super_admin"
ON public.team_profiles
FOR DELETE
TO authenticated
USING (public.is_super_admin());


-- ==============================================================================
-- 2. Create Immutable Audit Trail Table
-- CRITICAL FORENSIC REQUIREMENT: No UPDATE or DELETE is allowed for ANY role.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL CHECK (
    resource_type IN ('invoice', 'payment', 'client', 'lead', 'team', 'settings', 'auth')
  ),
  resource_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Audit Trail
-- Authenticated team members can view audit logs
CREATE POLICY "Audit logs readable by authenticated team"
ON public.audit_logs
FOR SELECT
TO authenticated
USING (true);

-- Authenticated team members can insert audit log records
CREATE POLICY "Audit logs insertable by authenticated actions"
ON public.audit_logs
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Explicitly NO UPDATE policy created -> Disallows updates for everyone.
-- Explicitly NO DELETE policy created -> Disallows deletes for everyone.

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_team_profiles_email ON public.team_profiles(email);
CREATE INDEX IF NOT EXISTS idx_team_profiles_role ON public.team_profiles(role);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON public.audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
