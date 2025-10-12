-- Migration: Change requirements from TEXT[] to INTEGER[] (skill IDs)
-- Date: 2025-10-12

-- Drop existing view and functions that depend on opportunities table
DROP VIEW IF EXISTS public.opportunity_view CASCADE;
DROP FUNCTION IF EXISTS public.explore_opportunities(double precision, double precision, integer, text[], date, date);
DROP FUNCTION IF EXISTS public.opportunities_in_view(double precision, double precision, double precision, double precision);

-- Change requirements column type from TEXT[] to INTEGER[]
-- First, we need to drop the old column and create a new one
-- (ALTER COLUMN TYPE doesn't work well with arrays and data conversion)
ALTER TABLE public.opportunities
DROP COLUMN IF EXISTS requirements;

ALTER TABLE public.opportunities
ADD COLUMN requirements INTEGER[];

-- Add a comment to document the column
COMMENT ON COLUMN public.opportunities.requirements IS 'Array of volunteer_skills IDs required for this opportunity';

-- Recreate the opportunity_view with INTEGER[] for requirements
CREATE OR REPLACE VIEW public.opportunity_view AS
SELECT 
    o.id,
    o.org_user_id,
    o.title,
    o.description,
    o.location_address,
    gis.ST_Y(o.location_geography::gis.geometry) as lat,
    gis.ST_X(o.location_geography::gis.geometry) as long,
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

-- Recreate explore_opportunities function with INTEGER[] for requirements
CREATE OR REPLACE FUNCTION public.explore_opportunities(
    p_lat double precision DEFAULT NULL,
    p_long double precision DEFAULT NULL,
    p_max_distance integer DEFAULT NULL,
    p_requirements integer[] DEFAULT NULL,
    p_start_date date DEFAULT NULL,
    p_end_date date DEFAULT NULL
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
        gis.ST_Y(o.location_geography::gis.geometry) as lat,
        gis.ST_X(o.location_geography::gis.geometry) as long,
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
                gis.ST_Distance(
                    o.location_geography,
                    gis.ST_SetSRID(gis.ST_MakePoint(p_long, p_lat), 4326)::gis.geography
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
            OR gis.ST_DWithin(
                o.location_geography,
                gis.ST_SetSRID(gis.ST_MakePoint(p_long, p_lat), 4326)::gis.geography,
                p_max_distance * 1000
            ))
        AND (p_requirements IS NULL 
            OR p_requirements <@ o.requirements)
        AND (p_start_date IS NULL OR o.start_date >= p_start_date)
        AND (p_end_date IS NULL OR o.end_date <= p_end_date)
    ORDER BY 
        CASE 
            WHEN p_lat IS NOT NULL AND p_long IS NOT NULL THEN
                gis.ST_Distance(
                    o.location_geography,
                    gis.ST_SetSRID(gis.ST_MakePoint(p_long, p_lat), 4326)::gis.geography
                )
            ELSE 0
        END;
END;
$$;

-- Recreate opportunities_in_view function with INTEGER[] for requirements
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
        gis.ST_Y(o.location_geography::gis.geometry) as lat,
        gis.ST_X(o.location_geography::gis.geometry) as long,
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
        AND gis.ST_Within(
            o.location_geography::gis.geometry,
            gis.ST_MakeEnvelope(min_long, min_lat, max_long, max_lat, 4326)
        );
END;
$$;

