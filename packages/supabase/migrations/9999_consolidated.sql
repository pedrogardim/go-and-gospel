-- =====================================================
-- GoAndGospel / GoGospel — Consolidated Schema Migration
-- =====================================================
-- Combines migrations 0001–0010 into a single initial migration.
-- =====================================================

-- =====================================================
-- 1. Extensions
-- =====================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =====================================================
-- 2. Tables
-- =====================================================

-- Users (extends auth.users)
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('volunteer', 'organization')),
    is_super_admin BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- Volunteer profiles
CREATE TABLE public.profiles_volunteers (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    birth_date DATE,
    gender VARCHAR(50),
    phone VARCHAR(30),
    city VARCHAR(100),
    state VARCHAR(100),
    bio TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT false,
    photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Volunteer skills (reference table)
CREATE TABLE public.volunteer_skills (
    id SERIAL PRIMARY KEY,
    skill_name VARCHAR(100) UNIQUE NOT NULL,
    icon TEXT,
    color TEXT,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Volunteer skills mapping
CREATE TABLE public.volunteer_skills_mapping (
    user_id UUID REFERENCES public.profiles_volunteers(user_id) ON DELETE CASCADE,
    skill_id INT REFERENCES public.volunteer_skills(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, skill_id)
);

-- Volunteer availability
CREATE TABLE public.availability (
    user_id UUID REFERENCES public.profiles_volunteers(user_id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK(day_of_week >= 0 AND day_of_week <= 6),
    period VARCHAR(15) NOT NULL CHECK (period IN ('morning', 'afternoon', 'evening')),
    PRIMARY KEY (user_id, day_of_week, period)
);

-- Organization profiles
CREATE TABLE public.profiles_organizations (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    org_name VARCHAR(255) NOT NULL,
    website TEXT,
    cnpj VARCHAR(20) UNIQUE,
    description TEXT,
    location_address TEXT,
    location_geography geography(Point, 4326),
    is_verified BOOLEAN NOT NULL DEFAULT false,
    reference_point TEXT,
    photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Organization areas (reference table)
CREATE TABLE public.organization_areas (
    id SERIAL PRIMARY KEY,
    area_name VARCHAR(100) UNIQUE NOT NULL,
    icon TEXT,
    color TEXT,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Organization areas mapping
CREATE TABLE public.organization_areas_mapping (
    user_id UUID REFERENCES public.profiles_organizations(user_id) ON DELETE CASCADE,
    area_id INT REFERENCES public.organization_areas(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, area_id)
);

-- User documents
CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    file_url TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Opportunities
CREATE TABLE public.opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_user_id UUID REFERENCES public.profiles_organizations(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    location_address TEXT,
    location_geography geography(Point, 4326),
    requirements INTEGER[],
    start_date DATE,
    period VARCHAR(15) CHECK (period IN ('morning', 'afternoon', 'evening')),
    end_date DATE,
    duration BIGINT,
    vacancies INT,
    images TEXT[],
    country TEXT,
    approved BOOLEAN NOT NULL DEFAULT false,
    active BOOLEAN NOT NULL DEFAULT true,
    contact_name TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

COMMENT ON COLUMN public.opportunities.period IS 'Time period of the day for the opportunity: morning, afternoon, or evening';
COMMENT ON COLUMN public.opportunities.requirements IS 'Array of volunteer_skills IDs required for this opportunity';

-- Applications
CREATE TABLE public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles_volunteers(user_id) ON DELETE CASCADE,
    opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied')),
    application_message TEXT,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT applications_user_id_opportunity_id_key UNIQUE (user_id, opportunity_id)
);

-- Messages
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    receiver_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    read_at TIMESTAMP WITH TIME ZONE
);

-- Verification codes
CREATE TABLE public.verification_code (
    id BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
    description TEXT,
    code TEXT DEFAULT md5((random())::text) UNIQUE,
    created_by_user_id UUID REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    usage_limit BIGINT,
    CONSTRAINT verification_code_pkey PRIMARY KEY (id),
    CONSTRAINT verification_code_code_key UNIQUE (code)
);

-- User verification code usage
CREATE TABLE public.user_verification_code (
    id BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    verification_code_id BIGINT REFERENCES public.verification_code(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT user_verification_code_pkey PRIMARY KEY (id),
    CONSTRAINT user_verification_code_user_id_key UNIQUE (user_id)
);

-- Favorites
CREATE TABLE public.favorites (
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (user_id, opportunity_id)
);

-- =====================================================
-- 3. Indexes
-- =====================================================

CREATE INDEX idx_opportunities_location ON public.opportunities USING GIST(location_geography);
CREATE INDEX idx_profiles_organizations_location ON public.profiles_organizations USING GIST(location_geography);
CREATE INDEX idx_applications_status ON public.applications(status);
CREATE INDEX idx_applications_user_id ON public.applications(user_id);
CREATE INDEX idx_applications_opportunity_id ON public.applications(opportunity_id);
CREATE INDEX idx_organization_areas_mapping_area_id ON public.organization_areas_mapping(area_id);
CREATE INDEX idx_volunteer_skills_mapping_skill_id ON public.volunteer_skills_mapping(skill_id);
CREATE INDEX idx_opportunities_org_user_id ON public.opportunities(org_user_id);
CREATE INDEX idx_opportunities_approved_active ON public.opportunities(approved, active);
CREATE INDEX idx_messages_application_id ON public.messages(application_id);
CREATE INDEX idx_verification_code_code ON public.verification_code(code);
CREATE INDEX idx_user_verification_code_user_id ON public.user_verification_code(user_id);
CREATE INDEX idx_users_is_super_admin ON public.users(is_super_admin) WHERE is_super_admin = true;
CREATE INDEX idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX idx_favorites_opportunity_id ON public.favorites(opportunity_id);

-- =====================================================
-- 4. Triggers
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_volunteers_updated_at BEFORE UPDATE ON public.profiles_volunteers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_organizations_updated_at BEFORE UPDATE ON public.profiles_organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_opportunities_updated_at BEFORE UPDATE ON public.opportunities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON public.applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Helper function for RLS policies and admin protection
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

GRANT EXECUTE ON FUNCTION public.is_super_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin(UUID) TO anon;

-- Prevent users from modifying their own is_super_admin status
CREATE OR REPLACE FUNCTION public.prevent_self_admin_promotion()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NEW;
    END IF;

    IF OLD.is_super_admin != NEW.is_super_admin THEN
        IF NOT public.is_super_admin(auth.uid()) THEN
            RAISE EXCEPTION 'Permission denied: Cannot modify is_super_admin status';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER prevent_self_admin_promotion_trigger
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_self_admin_promotion();

-- =====================================================
-- 5. Views and Functions
-- =====================================================

CREATE OR REPLACE VIEW public.opportunity_view AS
SELECT
    o.id,
    o.org_user_id,
    o.title,
    o.description,
    o.location_address,
    ST_Y(o.location_geography::geometry) as lat,
    ST_X(o.location_geography::geometry) as long,
    o.requirements,
    o.start_date,
    o.period,
    o.end_date,
    o.duration,
    o.vacancies,
    o.images,
    o.country,
    o.approved,
    o.active,
    o.contact_name,
    o.contact_email,
    o.contact_phone,
    o.created_at,
    o.updated_at
FROM public.opportunities o;

CREATE OR REPLACE FUNCTION public.explore_opportunities(
    p_lat double precision DEFAULT NULL,
    p_long double precision DEFAULT NULL,
    p_max_distance integer DEFAULT NULL,
    p_requirements integer[] DEFAULT NULL,
    p_start_date date DEFAULT NULL,
    p_end_date date DEFAULT NULL,
    p_sort_mode text DEFAULT 'proximity'
)
RETURNS TABLE (
    id uuid,
    org_user_id uuid,
    title varchar,
    description text,
    location_address text,
    lat double precision,
    long double precision,
    requirements integer[],
    start_date date,
    period varchar,
    end_date date,
    duration bigint,
    vacancies int,
    images text[],
    country text,
    approved boolean,
    active boolean,
    contact_name text,
    contact_email text,
    contact_phone text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    distance double precision,
    profiles_organizations jsonb
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        o.id,
        o.org_user_id,
        o.title,
        o.description,
        o.location_address,
        ST_Y(o.location_geography::geometry) as lat,
        ST_X(o.location_geography::geometry) as long,
        o.requirements,
        o.start_date,
        o.period,
        o.end_date,
        o.duration,
        o.vacancies,
        o.images,
        o.country,
        o.approved,
        o.active,
        o.contact_name,
        o.contact_email,
        o.contact_phone,
        o.created_at,
        o.updated_at,
        CASE
            WHEN p_lat IS NOT NULL AND p_long IS NOT NULL THEN
                ST_Distance(
                    o.location_geography,
                    ST_SetSRID(ST_MakePoint(p_long, p_lat), 4326)::geography
                ) / 1000.0
            ELSE NULL
        END as distance,
        jsonb_build_object(
            'user_id', po.user_id,
            'org_name', po.org_name,
            'photo_url', po.photo_url,
            'is_verified', po.is_verified,
            'website', po.website,
            'description', po.description,
            'location_address', po.location_address
        ) as profiles_organizations
    FROM public.opportunities o
    LEFT JOIN public.profiles_organizations po ON o.org_user_id = po.user_id
    WHERE o.approved = true
        AND o.active = true
        AND (p_max_distance IS NULL
            OR p_lat IS NULL
            OR p_long IS NULL
            OR ST_DWithin(
                o.location_geography,
                ST_SetSRID(ST_MakePoint(p_long, p_lat), 4326)::geography,
                p_max_distance * 1000
            ))
        AND (p_requirements IS NULL
            OR p_requirements <@ o.requirements)
        AND (p_start_date IS NULL OR o.start_date >= p_start_date)
        AND (p_end_date IS NULL OR o.end_date <= p_end_date)
    ORDER BY
        CASE
            WHEN p_sort_mode = 'recent' THEN
                o.created_at
        END DESC NULLS LAST,
        CASE
            WHEN p_sort_mode = 'urgent' THEN
                COALESCE(o.start_date, o.created_at::date)
        END ASC NULLS LAST,
        CASE
            WHEN p_sort_mode = 'proximity' OR p_sort_mode IS NULL THEN
                CASE
                    WHEN p_lat IS NOT NULL AND p_long IS NOT NULL THEN
                        ST_Distance(
                            o.location_geography,
                            ST_SetSRID(ST_MakePoint(p_long, p_lat), 4326)::geography
                        )
                    ELSE 0
                END
        END ASC NULLS LAST,
        CASE
            WHEN p_sort_mode = 'proximity' OR p_sort_mode IS NULL THEN
                o.created_at
        END DESC NULLS LAST;
END;
$$;

CREATE OR REPLACE FUNCTION public.opportunities_in_view(
    min_lat double precision,
    min_long double precision,
    max_lat double precision,
    max_long double precision
)
RETURNS TABLE (
    id uuid,
    org_user_id uuid,
    title varchar,
    description text,
    location_address text,
    lat double precision,
    long double precision,
    requirements integer[],
    start_date date,
    period varchar,
    end_date date,
    duration bigint,
    vacancies int,
    images text[],
    country text,
    approved boolean,
    active boolean,
    contact_name text,
    contact_email text,
    contact_phone text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    profiles_organizations jsonb
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        o.id,
        o.org_user_id,
        o.title,
        o.description,
        o.location_address,
        ST_Y(o.location_geography::geometry) as lat,
        ST_X(o.location_geography::geometry) as long,
        o.requirements,
        o.start_date,
        o.period,
        o.end_date,
        o.duration,
        o.vacancies,
        o.images,
        o.country,
        o.approved,
        o.active,
        o.contact_name,
        o.contact_email,
        o.contact_phone,
        o.created_at,
        o.updated_at,
        jsonb_build_object(
            'user_id', po.user_id,
            'org_name', po.org_name,
            'photo_url', po.photo_url,
            'is_verified', po.is_verified,
            'website', po.website,
            'description', po.description,
            'location_address', po.location_address
        ) as profiles_organizations
    FROM public.opportunities o
    LEFT JOIN public.profiles_organizations po ON o.org_user_id = po.user_id
    WHERE o.approved = true
        AND o.active = true
        AND ST_Within(
            o.location_geography::geometry,
            ST_MakeEnvelope(min_long, min_lat, max_long, max_lat, 4326)
        );
END;
$$;

CREATE OR REPLACE FUNCTION public.count_applications_for_opportunity(opportunity_id_param uuid)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
    application_count integer;
BEGIN
    SELECT COUNT(*)
    INTO application_count
    FROM public.applications
    WHERE opportunity_id = opportunity_id_param;

    RETURN application_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.user_has_applied(user_id_param uuid, opportunity_id_param uuid)
RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
    has_applied boolean;
BEGIN
    SELECT EXISTS(
        SELECT 1
        FROM public.applications
        WHERE user_id = user_id_param
        AND opportunity_id = opportunity_id_param
    ) INTO has_applied;

    RETURN has_applied;
END;
$$;

CREATE OR REPLACE FUNCTION public.verify_user_with_code(
    p_user_id uuid,
    p_verification_code text
)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
    v_code_id bigint;
    v_usage_limit bigint;
    v_usage_count bigint;
BEGIN
    SELECT id, usage_limit
    INTO v_code_id, v_usage_limit
    FROM public.verification_code
    WHERE code = p_verification_code;

    IF v_code_id IS NULL THEN
        RETURN 'INVALID_CODE';
    END IF;

    IF v_usage_limit IS NOT NULL THEN
        SELECT COUNT(*)
        INTO v_usage_count
        FROM public.user_verification_code
        WHERE verification_code_id = v_code_id;

        IF v_usage_count >= v_usage_limit THEN
            RETURN 'CODE_LIMIT_REACHED';
        END IF;
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.user_verification_code
        WHERE user_id = p_user_id
    ) THEN
        RETURN 'USER_ALREADY_VERIFIED';
    END IF;

    INSERT INTO public.user_verification_code (user_id, verification_code_id)
    VALUES (p_user_id, v_code_id);

    UPDATE public.profiles_volunteers
    SET is_verified = true
    WHERE user_id = p_user_id;

    IF NOT FOUND THEN
        UPDATE public.profiles_organizations
        SET is_verified = true
        WHERE user_id = p_user_id;

        IF NOT FOUND THEN
            DELETE FROM public.user_verification_code
            WHERE user_id = p_user_id AND verification_code_id = v_code_id;

            RETURN 'USER_PROFILE_NOT_FOUND';
        END IF;
    END IF;

    RETURN 'SUCCESS';
END;
$$;

-- =====================================================
-- 6. Row Level Security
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
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- public.users
CREATE POLICY "Super admins have full access to users"
ON public.users FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Users can read own record"
ON public.users FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update own record"
ON public.users FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- public.profiles_volunteers
CREATE POLICY "Super admins have full access to volunteer profiles"
ON public.profiles_volunteers FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Volunteers can read own profile"
ON public.profiles_volunteers FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Volunteers can update own profile"
ON public.profiles_volunteers FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Volunteers can insert own profile"
ON public.profiles_volunteers FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can read all volunteer profiles"
ON public.profiles_volunteers FOR SELECT
USING (true);

-- public.profiles_organizations
CREATE POLICY "Super admins have full access to organization profiles"
ON public.profiles_organizations FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Organizations can read own profile"
ON public.profiles_organizations FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Organizations can update own profile"
ON public.profiles_organizations FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Organizations can insert own profile"
ON public.profiles_organizations FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can read all organization profiles"
ON public.profiles_organizations FOR SELECT
USING (true);

-- public.opportunities
CREATE POLICY "Super admins have full access to opportunities"
ON public.opportunities FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Public can read approved active opportunities"
ON public.opportunities FOR SELECT
USING (approved = true AND active = true);

CREATE POLICY "Organizations can read own opportunities"
ON public.opportunities FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = org_user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Organizations can insert own opportunities"
ON public.opportunities FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = org_user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Organizations can update own opportunities"
ON public.opportunities FOR UPDATE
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

CREATE POLICY "Organizations can delete own opportunities"
ON public.opportunities FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = org_user_id AND user_id = auth.uid()
  )
);

-- public.applications
CREATE POLICY "Super admins have full access to applications"
ON public.applications FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Volunteers can read own applications"
ON public.applications FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = applications.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Volunteers can create applications"
ON public.applications FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = applications.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Volunteers can update own applications"
ON public.applications FOR UPDATE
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
);

CREATE POLICY "Organizations can read applications for their opportunities"
ON public.applications FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.opportunities o
    JOIN public.profiles_organizations po ON o.org_user_id = po.user_id
    WHERE o.id = applications.opportunity_id AND po.user_id = auth.uid()
  )
);

-- public.messages
CREATE POLICY "Super admins have full access to messages"
ON public.messages FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Users can read own messages"
ON public.messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can create messages as sender"
ON public.messages FOR INSERT
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update messages they received"
ON public.messages FOR UPDATE
USING (auth.uid() = receiver_id)
WITH CHECK (auth.uid() = receiver_id);

-- public.documents
CREATE POLICY "Super admins have full access to documents"
ON public.documents FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Users can read own documents"
ON public.documents FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own documents"
ON public.documents FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents"
ON public.documents FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
ON public.documents FOR DELETE
USING (auth.uid() = user_id);

-- public.verification_code
CREATE POLICY "Super admins have full access to verification codes"
ON public.verification_code FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Public can read verification codes"
ON public.verification_code FOR SELECT
USING (true);

-- public.user_verification_code
CREATE POLICY "Super admins have full access to user verification codes"
ON public.user_verification_code FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Users can read own verification code record"
ON public.user_verification_code FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own verification code record"
ON public.user_verification_code FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- public.volunteer_skills
CREATE POLICY "Public can read volunteer skills"
ON public.volunteer_skills FOR SELECT
USING (true);

CREATE POLICY "Super admins have full access to volunteer skills"
ON public.volunteer_skills FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

-- public.organization_areas
CREATE POLICY "Public can read organization areas"
ON public.organization_areas FOR SELECT
USING (true);

CREATE POLICY "Super admins have full access to organization areas"
ON public.organization_areas FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

-- public.volunteer_skills_mapping
CREATE POLICY "Super admins have full access to volunteer skills mapping"
ON public.volunteer_skills_mapping FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Volunteers can read own skill mappings"
ON public.volunteer_skills_mapping FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = volunteer_skills_mapping.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Volunteers can insert own skill mappings"
ON public.volunteer_skills_mapping FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = volunteer_skills_mapping.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Volunteers can delete own skill mappings"
ON public.volunteer_skills_mapping FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = volunteer_skills_mapping.user_id AND user_id = auth.uid()
  )
);

-- public.organization_areas_mapping
CREATE POLICY "Super admins have full access to organization areas mapping"
ON public.organization_areas_mapping FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Organizations can read own area mappings"
ON public.organization_areas_mapping FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = organization_areas_mapping.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Organizations can insert own area mappings"
ON public.organization_areas_mapping FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = organization_areas_mapping.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Organizations can delete own area mappings"
ON public.organization_areas_mapping FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_organizations
    WHERE user_id = organization_areas_mapping.user_id AND user_id = auth.uid()
  )
);

-- public.availability
CREATE POLICY "Super admins have full access to availability"
ON public.availability FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Volunteers can read own availability"
ON public.availability FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = availability.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Volunteers can insert own availability"
ON public.availability FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = availability.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Volunteers can update own availability"
ON public.availability FOR UPDATE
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

CREATE POLICY "Volunteers can delete own availability"
ON public.availability FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = availability.user_id AND user_id = auth.uid()
  )
);

-- public.favorites
CREATE POLICY "Super admins have full access to favorites"
ON public.favorites FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Volunteers can read own favorites"
ON public.favorites FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = favorites.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Volunteers can create own favorites"
ON public.favorites FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = favorites.user_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Volunteers can delete own favorites"
ON public.favorites FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles_volunteers
    WHERE user_id = favorites.user_id AND user_id = auth.uid()
  )
);

-- =====================================================
-- 7. Storage
-- =====================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'uploads',
  'uploads',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'uploads' AND
  auth.uid() IS NOT NULL
);

CREATE POLICY "Authenticated users can update files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'uploads')
WITH CHECK (bucket_id = 'uploads');

CREATE POLICY "Authenticated users can delete files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'uploads');

CREATE POLICY "Public can read files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'uploads');

CREATE POLICY "Authenticated users can read files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'uploads');

-- =====================================================
-- Post-migration: set at least one super admin manually:
-- UPDATE public.users SET is_super_admin = true WHERE id = '<user_uuid>';
-- =====================================================
