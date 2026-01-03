-- =====================================================
-- Migration: Add unique constraint on applications(user_id, opportunity_id)
-- Issue: IDE-32
-- =====================================================
-- This migration adds a unique constraint to prevent duplicate applications
-- from the same user to the same opportunity.
-- =====================================================

-- Add unique constraint on (user_id, opportunity_id)
-- This prevents users from applying to the same opportunity multiple times
-- Using DO block to make migration idempotent
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'applications_user_id_opportunity_id_key'
        AND conrelid = 'public.applications'::regclass
    ) THEN
        ALTER TABLE public.applications
        ADD CONSTRAINT applications_user_id_opportunity_id_key 
        UNIQUE (user_id, opportunity_id);
    END IF;
END $$;

