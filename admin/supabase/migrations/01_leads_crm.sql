-- ==============================================================================
-- Trust Trio: Phase 2 - Leads & CRM Schema with Strict Row Level Security (RLS)
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENQUIRIES TABLE (Intake from Public Website)
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company_name TEXT,
    service_requested TEXT,
    message TEXT,
    source TEXT DEFAULT 'public_website',
    status TEXT DEFAULT 'unread' CHECK (status IN ('unread', 'reviewed', 'promoted', 'archived')),
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. LEADS TABLE (CRM Pipeline Management)
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company_name TEXT,
    service_interest TEXT,
    pipeline_stage TEXT DEFAULT 'new' CHECK (pipeline_stage IN ('new', 'contacted', 'evaluating', 'proposal_sent', 'qualified', 'lost')),
    estimated_value NUMERIC(14, 2) DEFAULT 0.00,
    currency TEXT DEFAULT 'USD' CHECK (currency IN ('USD', 'INR')),
    assigned_to TEXT DEFAULT 'Unassigned',
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    notes_summary TEXT,
    converted_to_client_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. LEAD ACTIVITIES TABLE (Audit & Progression Timeline)
CREATE TABLE IF NOT EXISTS public.lead_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE NOT NULL,
    actor_name TEXT NOT NULL DEFAULT 'System',
    activity_type TEXT NOT NULL CHECK (activity_type IN ('stage_change', 'note_added', 'call_logged', 'email_sent', 'assigned', 'promoted')),
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. LEAD NOTES TABLE (Internal Private Team Notes)
CREATE TABLE IF NOT EXISTS public.lead_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE NOT NULL,
    author_name TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- Policy A: Enquiries (Public Web Form Security)
-- ------------------------------------------------------------------------------
-- 1. Anonymous website visitors can INSERT new enquiries (Blind write-only)
DROP POLICY IF EXISTS "Public anonymous insert enquiry" ON public.enquiries;
CREATE POLICY "Public anonymous insert enquiry"
ON public.enquiries
FOR INSERT
TO anon
WITH CHECK (true);

-- 2. Authenticated team members can SELECT (read) enquiries
DROP POLICY IF EXISTS "Authenticated team can read enquiries" ON public.enquiries;
CREATE POLICY "Authenticated team can read enquiries"
ON public.enquiries
FOR SELECT
TO authenticated
USING (true);

-- 3. Authenticated team members can UPDATE enquiry status (e.g., mark as reviewed/promoted)
DROP POLICY IF EXISTS "Authenticated team can update enquiries" ON public.enquiries;
CREATE POLICY "Authenticated team can update enquiries"
ON public.enquiries
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- Policy B: Leads, Activities & Notes (Internal CRM Security)
-- ------------------------------------------------------------------------------
-- ZERO access for public / anon users on Leads
DROP POLICY IF EXISTS "Authenticated team full access leads" ON public.leads;
CREATE POLICY "Authenticated team full access leads"
ON public.leads
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Activities: Authenticated only
DROP POLICY IF EXISTS "Authenticated team full access lead_activities" ON public.lead_activities;
CREATE POLICY "Authenticated team full access lead_activities"
ON public.lead_activities
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Notes: Authenticated only
DROP POLICY IF EXISTS "Authenticated team full access lead_notes" ON public.lead_notes;
CREATE POLICY "Authenticated team full access lead_notes"
ON public.lead_notes
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- ==============================================================================
-- SAMPLE INITIAL DATA (Optional seed for rapid testing in Supabase)
-- ==============================================================================
INSERT INTO public.enquiries (id, full_name, email, phone, company_name, service_requested, message, status)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'Alexander Vance', 'avance@apexwealth.com', '+1 (415) 890-2341', 'Apex Wealth Partners LLC', 'CPA Firm Cross-Border Tax', 'We need cross-border advisory for US-India cross-entity structure.', 'reviewed'),
    ('22222222-2222-2222-2222-222222222222', 'Priya Sharma', 'priya@indicventures.in', '+91 98201 44521', 'Indic Ventures India Pvt Ltd', 'Corporate Advisory & GST Compliance', 'Looking for monthly accounting, GST compliance, and secretarial audit.', 'unread')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.leads (id, enquiry_id, full_name, email, phone, company_name, service_interest, pipeline_stage, estimated_value, currency, assigned_to, priority, notes_summary)
VALUES
    ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'Alexander Vance', 'avance@apexwealth.com', '+1 (415) 890-2341', 'Apex Wealth Partners LLC', 'CPA Firm Cross-Border Tax', 'evaluating', 15000.00, 'USD', 'Partner Vance', 'high', 'Reviewed initial tax disclosures. Sending dual-jurisdiction engagement retainer proposal.'),
    ('44444444-4444-4444-4444-444444444444', NULL, 'Rajesh Singhania', 'rajesh@singhaniagroup.com', '+91 99100 88219', 'Singhania Holdings', 'Family Office & Wealth Advisory', 'proposal_sent', 450000.00, 'INR', 'Senior Advisor Mehta', 'urgent', 'Proposal sent for ARN-278052 wealth advisory distribution and private trust restructuring.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.lead_activities (lead_id, actor_name, activity_type, description)
VALUES
    ('33333333-3333-3333-3333-333333333333', 'System', 'promoted', 'Promoted from public website enquiry to active CRM lead.'),
    ('33333333-3333-3333-3333-333333333333', 'Partner Vance', 'stage_change', 'Stage moved from New to Evaluating.'),
    ('44444444-4444-4444-4444-444444444444', 'Senior Advisor Mehta', 'email_sent', 'Dispatched wealth restructuring proposal with ARN-278052 statutory notice.')
ON CONFLICT DO NOTHING;
