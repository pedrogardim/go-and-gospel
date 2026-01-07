-- =====================================================
-- Migration: Add Favorites Table
-- Issue: IDE-13
-- =====================================================
-- This migration adds:
-- 1. favorites table for volunteers to save opportunities
-- 2. Indexes for performance
-- 3. RLS policies for user-specific access
-- =====================================================

-- =====================================================
-- 1. Create Favorites Table
-- =====================================================

CREATE TABLE IF NOT EXISTS public.favorites (
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (user_id, opportunity_id)
);

-- =====================================================
-- 2. Create Indexes for Performance
-- =====================================================

-- Index for querying user's favorites
CREATE INDEX IF NOT EXISTS idx_favorites_user_id 
ON public.favorites(user_id);

-- Index for querying opportunity's favorite count (if needed in future)
CREATE INDEX IF NOT EXISTS idx_favorites_opportunity_id 
ON public.favorites(opportunity_id);

-- =====================================================
-- 3. Enable RLS
-- =====================================================

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 4. Create RLS Policies
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to favorites" ON public.favorites;
CREATE POLICY "Super admins have full access to favorites"
ON public.favorites
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

-- Volunteers: Read own favorites
DROP POLICY IF EXISTS "Volunteers can read own favorites" ON public.favorites;
CREATE POLICY "Volunteers can read own favorites"
ON public.favorites
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = favorites.user_id AND user_id = auth.uid()
  )
);

-- Volunteers: Create own favorites
DROP POLICY IF EXISTS "Volunteers can create own favorites" ON public.favorites;
CREATE POLICY "Volunteers can create own favorites"
ON public.favorites
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = favorites.user_id AND user_id = auth.uid()
  )
);

-- Volunteers: Delete own favorites
DROP POLICY IF EXISTS "Volunteers can delete own favorites" ON public.favorites;
CREATE POLICY "Volunteers can delete own favorites"
ON public.favorites
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = favorites.user_id AND user_id = auth.uid()
  )
);

