-- ==============================================================================
-- Trust Trio: Phase 4 - Dual-Currency Invoicing Engine Schema with RLS
-- Run this in your Supabase SQL Editor
-- ==============================================================================

-- 1. INVOICES TABLE
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES public.clients(id) ON DELETE RESTRICT NOT NULL,
    invoice_number TEXT UNIQUE NOT NULL, -- e.g. INV-USD-2026-001 or INV-INR-2026-001
    currency TEXT NOT NULL CHECK (currency IN ('USD', 'INR')),
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL,
    subtotal NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    tax_rate NUMERIC(5, 2) DEFAULT 0.00,
    tax_total NUMERIC(14, 2) DEFAULT 0.00,
    grand_total NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    paid_amount NUMERIC(14, 2) DEFAULT 0.00,
    balance_due NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'issued', 'partially_paid', 'paid', 'overdue', 'voided')),
    billing_name TEXT NOT NULL,
    billing_address TEXT,
    tax_id TEXT, -- EIN for US, GSTIN for India
    pan_number TEXT, -- For Indian entities
    notes TEXT,
    payment_terms TEXT DEFAULT 'Net 15',
    pdf_url TEXT,
    void_reason TEXT,
    voided_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. INVOICE ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID REFERENCES public.invoices(id) ON DELETE CASCADE NOT NULL,
    description TEXT NOT NULL,
    sac_code TEXT, -- Services Accounting Code for Indian GST (e.g. 998231 for Tax/Accounting)
    quantity NUMERIC(10, 2) NOT NULL DEFAULT 1.00,
    unit_price NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    tax_rate NUMERIC(5, 2) DEFAULT 0.00,
    amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;

-- Anonymous public visitors have ZERO access to billing/invoice data
DROP POLICY IF EXISTS "Public no access invoices" ON public.invoices;
DROP POLICY IF EXISTS "Public no access invoice_items" ON public.invoice_items;

-- Authenticated team members have access to manage invoices
CREATE POLICY "Authenticated team full access invoices"
ON public.invoices
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated team full access invoice_items"
ON public.invoice_items
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- ==============================================================================
-- SAMPLE INITIAL DATA (Dual-Currency Sample Invoices)
-- ==============================================================================
INSERT INTO public.invoices (
    id, client_id, invoice_number, currency, issue_date, due_date,
    subtotal, tax_rate, tax_total, grand_total, paid_amount, balance_due,
    status, billing_name, billing_address, tax_id, payment_terms, notes
)
VALUES
    (
        '11111111-2222-3333-4444-555555555555',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        'INV-USD-2026-001', 'USD',
        CURRENT_DATE - INTERVAL '10 days',
        CURRENT_DATE + INTERVAL '20 days',
        12500.00, 0.00, 0.00, 12500.00, 0.00, 12500.00,
        'issued', 'Apex Wealth Partners LLC',
        '555 California Street, Suite 2400, San Francisco, CA 94104, United States',
        'EIN-84-2901928', 'Net 30', 'US-India Cross-Border Entity Structuring retainer.'
    ),
    (
        '22222222-3333-4444-5555-666666666666',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        'INV-INR-2026-001', 'INR',
        CURRENT_DATE - INTERVAL '5 days',
        CURRENT_DATE + INTERVAL '10 days',
        150000.00, 18.00, 27000.00, 177000.00, 0.00, 177000.00,
        'issued', 'Indic Ventures India Pvt Ltd',
        'Prestige Tech Park, Outer Ring Road, Bengaluru, Karnataka 560103, India',
        '29AABCI1234F1Z5', 'Net 15', 'Monthly Corporate Bookkeeping, GST Return Filing and Compliance Retainer.'
    )
ON CONFLICT (invoice_number) DO NOTHING;

INSERT INTO public.invoice_items (invoice_id, description, sac_code, quantity, unit_price, tax_rate, amount)
VALUES
    ('11111111-2222-3333-4444-555555555555', 'Cross-Border Entity Advisory (Delaware & India)', NULL, 1.00, 8500.00, 0.00, 8500.00),
    ('11111111-2222-3333-4444-555555555555', 'Transfer Pricing & Treaty Structuring Analysis', NULL, 1.00, 4000.00, 0.00, 4000.00),
    ('22222222-3333-4444-5555-666666666666', 'Corporate Accounting Retainer (Monthly)', '998231', 1.00, 100000.00, 18.00, 100000.00),
    ('22222222-3333-4444-5555-666666666666', 'GST Statutory Filings & Reconciliation (GSTR-1, 3B)', '998231', 1.00, 50000.00, 18.00, 50000.00)
ON CONFLICT DO NOTHING;
