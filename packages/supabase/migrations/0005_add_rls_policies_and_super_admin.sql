-- =====================================================
-- Migration: Add RLS Policies and Super Admin Support
-- Issue: IDE-5
-- =====================================================
-- This migration adds:
-- 1. is_super_admin column to public.users
-- 2. Helper function to check admin status
-- 3. RLS enabled on all public tables
-- 4. Comprehensive RLS policies for all tables
-- =====================================================

-- =====================================================
-- 1. Add Super Admin Support
-- =====================================================

-- Add is_super_admin column to users table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS is_super_admin BOOLEAN NOT NULL DEFAULT false;

-- Create partial index for performance (only indexes true values)
CREATE INDEX IF NOT EXISTS idx_users_is_super_admin 
ON public.users(is_super_admin) 
WHERE is_super_admin = true;

-- =====================================================
-- 2. Create Helper Function
-- =====================================================

-- Helper function to check if a user is a super admin
-- Uses SECURITY DEFINER so it can be used in RLS policies
CREATE OR REPLACE FUNCTION public.is_super_admin(user_id UUID)
RETURNS BOOLEAN 
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = user_id AND is_super_admin = true
  );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.is_super_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin(UUID) TO anon;

-- =====================================================
-- 3. Enable RLS on All Tables
-- =====================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles_volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_code ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_verification_code ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_skills_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_areas_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 4. Create RLS Policies
-- =====================================================

-- =====================================================
-- 4.1 public.users
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to users" ON public.users;
CREATE POLICY "Super admins have full access to users"
ON public.users
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

-- Users: Read own record
DROP POLICY IF EXISTS "Users can read own record" ON public.users;
CREATE POLICY "Users can read own record"
ON public.users
FOR SELECT
USING (auth.uid() = id);

-- Users: Update own record
-- Note: is_super_admin protection is handled by trigger (see below)
DROP POLICY IF EXISTS "Users can update own record" ON public.users;
CREATE POLICY "Users can update own record"
ON public.users
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- =====================================================
-- 4.2 public.profiles_volunteers
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to volunteer profiles" ON public.profiles_volunteers;
CREATE POLICY "Super admins have full access to volunteer profiles"
ON public.profiles_volunteers
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

-- Volunteers: Read/update own profile
DROP POLICY IF EXISTS "Volunteers can read own profile" ON public.profiles_volunteers;
CREATE POLICY "Volunteers can read own profile"
ON public.profiles_volunteers
FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Volunteers can update own profile" ON public.profiles_volunteers;
CREATE POLICY "Volunteers can update own profile"
ON public.profiles_volunteers
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Volunteers can insert own profile" ON public.profiles_volunteers;
CREATE POLICY "Volunteers can insert own profile"
ON public.profiles_volunteers
FOR INSERT
WITH CHECK (auth.uid() = user_id);-- Public: Read verified profiles (for opportunity matching)
DROP POLICY IF EXISTS "Public can read verified volunteer profiles" ON public.profiles_volunteers;
CREATE POLICY "Public can read verified volunteer profiles"
ON public.profiles_volunteers
FOR SELECT
USING (is_verified = true);-- =====================================================
-- 4.3 public.profiles_organizations
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to organization profiles" ON public.profiles_organizations;
CREATE POLICY "Super admins have full access to organization profiles"
ON public.profiles_organizations
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Organizations: Read/update own profile
DROP POLICY IF EXISTS "Organizations can read own profile" ON public.profiles_organizations;
CREATE POLICY "Organizations can read own profile"
ON public.profiles_organizations
FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Organizations can update own profile" ON public.profiles_organizations;
CREATE POLICY "Organizations can update own profile"
ON public.profiles_organizations
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Organizations can insert own profile" ON public.profiles_organizations;
CREATE POLICY "Organizations can insert own profile"
ON public.profiles_organizations
FOR INSERT
WITH CHECK (auth.uid() = user_id);-- Public: Read verified organizations
DROP POLICY IF EXISTS "Public can read verified organization profiles" ON public.profiles_organizations;
CREATE POLICY "Public can read verified organization profiles"
ON public.profiles_organizations
FOR SELECT
USING (is_verified = true);-- =====================================================
-- 4.4 public.opportunities
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to opportunities" ON public.opportunities;
CREATE POLICY "Super admins have full access to opportunities"
ON public.opportunities
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Public: Read approved and active opportunities
DROP POLICY IF EXISTS "Public can read approved active opportunities" ON public.opportunities;
CREATE POLICY "Public can read approved active opportunities"
ON public.opportunities
FOR SELECT
USING (approved = true AND active = true);-- Organizations: Full CRUD on own opportunities
DROP POLICY IF EXISTS "Organizations can read own opportunities" ON public.opportunities;
CREATE POLICY "Organizations can read own opportunities"
ON public.opportunities
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = org_user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Organizations can insert own opportunities" ON public.opportunities;
CREATE POLICY "Organizations can insert own opportunities"
ON public.opportunities
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = org_user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Organizations can update own opportunities" ON public.opportunities;
CREATE POLICY "Organizations can update own opportunities"
ON public.opportunities
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = org_user_id AND user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = org_user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Organizations can delete own opportunities" ON public.opportunities;
CREATE POLICY "Organizations can delete own opportunities"
ON public.opportunities
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = org_user_id AND user_id = auth.uid()
  )
);-- =====================================================
-- 4.5 public.applications
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to applications" ON public.applications;
CREATE POLICY "Super admins have full access to applications"
ON public.applications
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Volunteers: Read/update own applications, create applications
DROP POLICY IF EXISTS "Volunteers can read own applications" ON public.applications;
CREATE POLICY "Volunteers can read own applications"
ON public.applications
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = applications.user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Volunteers can create applications" ON public.applications;
CREATE POLICY "Volunteers can create applications"
ON public.applications
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = applications.user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Volunteers can update own applications" ON public.applications;
CREATE POLICY "Volunteers can update own applications"
ON public.applications
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = applications.user_id AND user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = applications.user_id AND user_id = auth.uid()
  )
);-- Organizations: Read applications for their opportunities
DROP POLICY IF EXISTS "Organizations can read applications for their opportunities" ON public.applications;
CREATE POLICY "Organizations can read applications for their opportunities"
ON public.applications
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.opportunities o
    JOIN public.profiles_organizations po ON o.org_user_id = po.user_id
    WHERE o.id = applications.opportunity_id AND po.user_id = auth.uid()
  )
);-- =====================================================
-- 4.6 public.messages
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to messages" ON public.messages;
CREATE POLICY "Super admins have full access to messages"
ON public.messages
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Users: Read messages where they are sender or receiver
DROP POLICY IF EXISTS "Users can read own messages" ON public.messages;
CREATE POLICY "Users can read own messages"
ON public.messages
FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);-- Users: Create messages (as sender)
DROP POLICY IF EXISTS "Users can create messages as sender" ON public.messages;
CREATE POLICY "Users can create messages as sender"
ON public.messages
FOR INSERT
WITH CHECK (auth.uid() = sender_id);-- Users: Update messages they sent (e.g., mark as read)
DROP POLICY IF EXISTS "Users can update messages they received" ON public.messages;
CREATE POLICY "Users can update messages they received"
ON public.messages
FOR UPDATE
USING (auth.uid() = receiver_id)
WITH CHECK (auth.uid() = receiver_id);-- =====================================================
-- 4.7 public.documents
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to documents" ON public.documents;
CREATE POLICY "Super admins have full access to documents"
ON public.documents
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Users: Full CRUD on own documents
DROP POLICY IF EXISTS "Users can read own documents" ON public.documents;
CREATE POLICY "Users can read own documents"
ON public.documents
FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own documents" ON public.documents;
CREATE POLICY "Users can create own documents"
ON public.documents
FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own documents" ON public.documents;
CREATE POLICY "Users can update own documents"
ON public.documents
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own documents" ON public.documents;
CREATE POLICY "Users can delete own documents"
ON public.documents
FOR DELETE
USING (auth.uid() = user_id);-- =====================================================
-- 4.8 public.verification_code
-- =====================================================

-- Super admin: Full access (create, read, update, delete)
DROP POLICY IF EXISTS "Super admins have full access to verification codes" ON public.verification_code;
CREATE POLICY "Super admins have full access to verification codes"
ON public.verification_code
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Public: Read codes (for verification process)
DROP POLICY IF EXISTS "Public can read verification codes" ON public.verification_code;
CREATE POLICY "Public can read verification codes"
ON public.verification_code
FOR SELECT
USING (true);-- =====================================================
-- 4.9 public.user_verification_code
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to user verification codes" ON public.user_verification_code;
CREATE POLICY "Super admins have full access to user verification codes"
ON public.user_verification_code
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Users: Read own verification code record
DROP POLICY IF EXISTS "Users can read own verification code record" ON public.user_verification_code;
CREATE POLICY "Users can read own verification code record"
ON public.user_verification_code
FOR SELECT
USING (auth.uid() = user_id);-- Users: Insert own verification code record (when using code)
DROP POLICY IF EXISTS "Users can insert own verification code record" ON public.user_verification_code;
CREATE POLICY "Users can insert own verification code record"
ON public.user_verification_code
FOR INSERT
WITH CHECK (auth.uid() = user_id);-- =====================================================
-- 4.10 Reference Tables: volunteer_skills
-- =====================================================

-- Public: Read access
DROP POLICY IF EXISTS "Public can read volunteer skills" ON public.volunteer_skills;
CREATE POLICY "Public can read volunteer skills"
ON public.volunteer_skills
FOR SELECT
USING (true);-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to volunteer skills" ON public.volunteer_skills;
CREATE POLICY "Super admins have full access to volunteer skills"
ON public.volunteer_skills
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- =====================================================
-- 4.11 Reference Tables: organization_areas
-- =====================================================

-- Public: Read access
DROP POLICY IF EXISTS "Public can read organization areas" ON public.organization_areas;
CREATE POLICY "Public can read organization areas"
ON public.organization_areas
FOR SELECT
USING (true);-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to organization areas" ON public.organization_areas;
CREATE POLICY "Super admins have full access to organization areas"
ON public.organization_areas
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- =====================================================
-- 4.12 Mapping Tables: volunteer_skills_mapping
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to volunteer skills mapping" ON public.volunteer_skills_mapping;
CREATE POLICY "Super admins have full access to volunteer skills mapping"
ON public.volunteer_skills_mapping
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Users: Full CRUD on own mappings
DROP POLICY IF EXISTS "Volunteers can read own skill mappings" ON public.volunteer_skills_mapping;
CREATE POLICY "Volunteers can read own skill mappings"
ON public.volunteer_skills_mapping
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = volunteer_skills_mapping.user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Volunteers can insert own skill mappings" ON public.volunteer_skills_mapping;
CREATE POLICY "Volunteers can insert own skill mappings"
ON public.volunteer_skills_mapping
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = volunteer_skills_mapping.user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Volunteers can delete own skill mappings" ON public.volunteer_skills_mapping;
CREATE POLICY "Volunteers can delete own skill mappings"
ON public.volunteer_skills_mapping
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = volunteer_skills_mapping.user_id AND user_id = auth.uid()
  )
);-- =====================================================
-- 4.13 Mapping Tables: organization_areas_mapping
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to organization areas mapping" ON public.organization_areas_mapping;
CREATE POLICY "Super admins have full access to organization areas mapping"
ON public.organization_areas_mapping
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Users: Full CRUD on own mappings
DROP POLICY IF EXISTS "Organizations can read own area mappings" ON public.organization_areas_mapping;
CREATE POLICY "Organizations can read own area mappings"
ON public.organization_areas_mapping
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = organization_areas_mapping.user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Organizations can insert own area mappings" ON public.organization_areas_mapping;
CREATE POLICY "Organizations can insert own area mappings"
ON public.organization_areas_mapping
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = organization_areas_mapping.user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Organizations can delete own area mappings" ON public.organization_areas_mapping;
CREATE POLICY "Organizations can delete own area mappings"
ON public.organization_areas_mapping
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = organization_areas_mapping.user_id AND user_id = auth.uid()
  )
);-- =====================================================
-- 4.14 Mapping Tables: availability
-- =====================================================

-- Super admin: Full access
DROP POLICY IF EXISTS "Super admins have full access to availability" ON public.availability;
CREATE POLICY "Super admins have full access to availability"
ON public.availability
FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));-- Users: Full CRUD on own availability
DROP POLICY IF EXISTS "Volunteers can read own availability" ON public.availability;
CREATE POLICY "Volunteers can read own availability"
ON public.availability
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = availability.user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Volunteers can insert own availability" ON public.availability;
CREATE POLICY "Volunteers can insert own availability"
ON public.availability
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = availability.user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Volunteers can update own availability" ON public.availability;
CREATE POLICY "Volunteers can update own availability"
ON public.availability
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = availability.user_id AND user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = availability.user_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Volunteers can delete own availability" ON public.availability;
CREATE POLICY "Volunteers can delete own availability"
ON public.availability
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = availability.user_id AND user_id = auth.uid()
  )
);-- =====================================================
-- 5. Protect is_super_admin Column
-- =====================================================

-- Create trigger function to prevent users from modifying their own is_super_admin status
CREATE OR REPLACE FUNCTION public.prevent_self_admin_promotion()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Allow if auth.uid() is NULL (service role context, e.g., SQL Editor)
    -- This allows admins to set initial super admin via SQL Editor
    IF auth.uid() IS NULL THEN
        RETURN NEW;
    END IF;
    
    -- If user is trying to change is_super_admin and they're not already a super admin
    -- (checked via the is_super_admin function), prevent the change
    IF OLD.is_super_admin != NEW.is_super_admin THEN
        -- Only allow if the current user is a super admin (can promote others)
        IF NOT public.is_super_admin(auth.uid()) THEN
            RAISE EXCEPTION 'Permission denied: Cannot modify is_super_admin status';
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger to enforce the protection
DROP TRIGGER IF EXISTS prevent_self_admin_promotion_trigger ON public.users;
CREATE TRIGGER prevent_self_admin_promotion_trigger
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_self_admin_promotion();

-- =====================================================
-- Migration Complete
-- =====================================================
-- IMPORTANT: After running this migration, manually set at least one
-- user as super admin for dashboard access:
--
-- UPDATE public.users SET is_super_admin = true WHERE id = '<user_uuid>';
-- =====================================================

