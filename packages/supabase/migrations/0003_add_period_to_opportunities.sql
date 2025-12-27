-- Migration: Add period field to opportunities table
-- Date: 2025-10-12

-- Add the period column to the opportunities table
ALTER TABLE public.opportunities
ADD COLUMN period VARCHAR(15) CHECK (period IN ('morning', 'afternoon', 'evening'));

-- Add a comment to document the column
COMMENT ON COLUMN public.opportunities.period IS 'Time period of the day for the opportunity: morning, afternoon, or evening';

