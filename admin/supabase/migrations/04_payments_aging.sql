-- ==============================================================================
-- Trust Trio: Phase 5 - Payments, Multi-Invoice Allocations & AR Aging Schema
-- Run this in your Supabase SQL Editor
-- ==============================================================================

-- 1. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES public.clients(id) ON DELETE RESTRICT NOT NULL,
    payment_reference TEXT UNIQUE NOT NULL, -- e.g. PAY-USD-2026-001 or PAY-INR-2026-001
    currency TEXT NOT NULL CHECK (currency IN ('USD', 'INR')),
    amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    allocated_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    unallocated_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('wire_transfer', 'ach', 'neft_rtgs', 'cheque', 'credit_card', 'upi')),
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'unallocated', 'partially_allocated', 'reversed')),
    source_type TEXT NOT NULL DEFAULT 'manual_recording' CHECK (source_type IN ('manual_recording', 'gateway_verified')),
    bank_reference TEXT,
    reversal_reason TEXT,
    reversed_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. INVOICE ALLOCATIONS TABLE (Junction Table)
CREATE TABLE IF NOT EXISTS public.invoice_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID REFERENCES public.payments(id) ON DELETE CASCADE NOT NULL,
    invoice_id UUID REFERENCES public.invoices(id) ON DELETE CASCADE NOT NULL,
    amount_allocated NUMERIC(14, 2) NOT NULL CHECK (amount_allocated > 0),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_allocations ENABLE ROW LEVEL SECURITY;

-- Anonymous public visitors have ZERO access to payment or allocation records
DROP POLICY IF EXISTS "Public no access payments" ON public.payments;
DROP POLICY IF EXISTS "Public no access invoice_allocations" ON public.invoice_allocations;

-- Authenticated team members have full access to payments
CREATE POLICY "Authenticated team full access payments"
ON public.payments
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated team full access invoice_allocations"
ON public.invoice_allocations
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- ==============================================================================
-- SAMPLE INITIAL DATA
-- ==============================================================================
INSERT INTO public.payments (
    id, client_id, payment_reference, currency, amount, allocated_amount,
    unallocated_amount, payment_method, payment_date, status, bank_reference, notes
)
VALUES
    (
        'aaaaaaaa-1111-2222-3333-444444444444',
        'cccccccc-cccc-cccc-cccc-cccccccccccc',
        'PAY-INR-2026-001', 'INR',
        150000.00, 150000.00, 0.00,
        'neft_rtgs', CURRENT_DATE - INTERVAL '5 days',
        'completed', 'HDFCN2602189210', 'Partial settlement for trust restructuring.'
    ),
    (
        'bbbbbbbb-1111-2222-3333-444444444444',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        'PAY-USD-2026-001', 'USD',
        2500.00, 0.00, 2500.00,
        'wire_transfer', CURRENT_DATE - INTERVAL '2 days',
        'unallocated', 'CITIW9921044', 'Advance retainer deposit to be credited to upcoming cross-border filing.'
    )
ON CONFLICT (payment_reference) DO NOTHING;

INSERT INTO public.invoice_allocations (payment_id, invoice_id, amount_allocated)
VALUES
    ('aaaaaaaa-1111-2222-3333-444444444444', '22222222-3333-4444-5555-666666666666', 150000.00)
ON CONFLICT DO NOTHING;
