-- =====================================================
-- Migration: Make All Profiles Publicly Accessible
-- Issue: IDE-26
-- =====================================================
-- This migration updates RLS policies to allow public
-- read access to all volunteer and organization profiles,
-- regardless of verification status.
-- =====================================================

-- =====================================================
-- 1. Update Volunteer Profiles Public Access Policy
-- =====================================================

-- Drop the old policy that only allowed verified profiles
DROP POLICY IF EXISTS "Public can read verified volunteer profiles" ON public.profiles_volunteers;

-- Create new policy that allows public read access to all volunteer profiles
CREATE POLICY "Public can read all volunteer profiles"
ON public.profiles_volunteers
FOR SELECT
USING (true);

-- =====================================================
-- 2. Update Organization Profiles Public Access Policy
-- =====================================================

-- Drop the old policy that only allowed verified profiles
DROP POLICY IF EXISTS "Public can read verified organization profiles" ON public.profiles_organizations;

-- Create new policy that allows public read access to all organization profiles
CREATE POLICY "Public can read all organization profiles"
ON public.profiles_organizations
FOR SELECT
USING (true);

-- =====================================================
-- Migration Complete
-- =====================================================
-- Note: This change makes all profiles (verified and unverified)
-- publicly accessible. Users can still read their own profiles
-- through existing policies, and super admins maintain full access.
-- =====================================================

