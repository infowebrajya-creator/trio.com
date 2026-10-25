-- ==============================================================================
-- Trust Trio: Phase 3 - Client Directory & Contacts Schema with RLS
-- Run this in your Supabase SQL Editor
-- ==============================================================================

-- 1. CLIENTS TABLE
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
    client_code TEXT UNIQUE NOT NULL,
    legal_name TEXT NOT NULL,
    client_type TEXT NOT NULL CHECK (client_type IN ('corporate', 'individual', 'cpa_firm', 'family_office')),
    primary_contact_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    billing_currency TEXT NOT NULL CHECK (billing_currency IN ('USD', 'INR')),
    tax_id TEXT, -- EIN / SSN for US, GSTIN for India
    pan_number TEXT, -- For Indian entities & individuals
    billing_address_line1 TEXT,
    billing_address_line2 TEXT,
    billing_city TEXT,
    billing_state TEXT,
    billing_postal_code TEXT,
    billing_country TEXT DEFAULT 'United States',
    assigned_partner TEXT DEFAULT 'Partner Vance',
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'onboarding', 'inactive', 'archived')),
    opening_balance NUMERIC(14, 2) DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CLIENT CONTACTS TABLE (Directory of stakeholders per client)
CREATE TABLE IF NOT EXISTS public.client_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE NOT NULL,
    full_name TEXT NOT NULL,
    title_role TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_contacts ENABLE ROW LEVEL SECURITY;

-- Anonymous public visitors have ZERO access to client records
DROP POLICY IF EXISTS "Public no access clients" ON public.clients;
DROP POLICY IF EXISTS "Public no access client_contacts" ON public.client_contacts;

-- Authenticated team members have access to manage clients
CREATE POLICY "Authenticated team full access clients"
ON public.clients
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated team full access client_contacts"
ON public.client_contacts
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- ==============================================================================
-- SAMPLE INITIAL DATA (Optional seed data for rapid Supabase testing)
-- ==============================================================================
INSERT INTO public.clients (
    id, client_code, legal_name, client_type, primary_contact_name, email, phone,
    billing_currency, tax_id, pan_number, billing_city, billing_state, billing_country,
    assigned_partner, status
)
VALUES
    (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'TT-2026-001', 'Apex Wealth Partners LLC',
        'cpa_firm', 'Alexander Vance', 'avance@apexwealth.com', '+1 (415) 890-2341',
        'USD', 'EIN-84-2901928', NULL, 'San Francisco', 'CA', 'United States',
        'Partner Vance', 'active'
    ),
    (
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'TT-2026-002', 'Indic Ventures India Pvt Ltd',
        'corporate', 'Priya Sharma', 'priya@indicventures.in', '+91 98201 44521',
        'INR', '29AABCI1234F1Z5', 'AABCI1234F', 'Bengaluru', 'Karnataka', 'India',
        'Senior Advisor Mehta', 'active'
    ),
    (
        'cccccccc-cccc-cccc-cccc-cccccccccccc', 'TT-2026-003', 'Singhania Family Office Trust',
        'family_office', 'Rajesh Singhania', 'rajesh@singhaniagroup.com', '+91 99100 88219',
        'INR', '27AAMCS5678G1Z9', 'AAMCS5678G', 'Mumbai', 'Maharashtra', 'India',
        'Senior Advisor Mehta', 'active'
    )
ON CONFLICT (client_code) DO NOTHING;

INSERT INTO public.client_contacts (client_id, full_name, title_role, email, phone, is_primary)
VALUES
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Alexander Vance', 'Managing Partner', 'avance@apexwealth.com', '+1 (415) 890-2341', TRUE),
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Sarah Jenkins', 'Tax Director', 'sjenkins@apexwealth.com', '+1 (415) 890-2349', FALSE),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Priya Sharma', 'Finance VP', 'priya@indicventures.in', '+91 98201 44521', TRUE)
ON CONFLICT DO NOTHING;
