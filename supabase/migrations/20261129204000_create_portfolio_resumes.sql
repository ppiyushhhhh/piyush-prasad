-- =============================================================================
-- Migration: Create Portfolio Resumes Persistent Storage
-- Description: Stores custom active portfolio résumé documents and metadata,
--              allowing uploaded PDF files to survive serverless redeployments.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.portfolio_resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename TEXT NOT NULL,
    file_base64 TEXT NOT NULL,
    size_bytes BIGINT NOT NULL,
    mime_type TEXT NOT NULL DEFAULT 'application/pdf',
    is_active BOOLEAN NOT NULL DEFAULT true,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast lookup of active resume
CREATE INDEX IF NOT EXISTS idx_portfolio_resumes_active
    ON public.portfolio_resumes(is_active, updated_at DESC);

-- Enable Row Level Security
ALTER TABLE public.portfolio_resumes ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Policies:
-- 1. Public (anon & authenticated) can SELECT the active resume document.
-- 2. Verified administrators can SELECT, INSERT, UPDATE all records.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read active resume" ON public.portfolio_resumes;
CREATE POLICY "Public read active resume"
    ON public.portfolio_resumes
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

DROP POLICY IF EXISTS "Admin manage resumes" ON public.portfolio_resumes;
CREATE POLICY "Admin manage resumes"
    ON public.portfolio_resumes
    FOR ALL
    TO authenticated
    USING (public.has_role(auth.uid(), 'admin'))
    WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Grants
GRANT SELECT ON public.portfolio_resumes TO anon, authenticated;
GRANT ALL ON public.portfolio_resumes TO authenticated;
GRANT ALL ON public.portfolio_resumes TO service_role;
