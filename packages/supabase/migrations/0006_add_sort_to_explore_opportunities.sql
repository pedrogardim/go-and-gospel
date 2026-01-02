-- Migration: Add sort parameter to explore_opportunities function
-- Date: 2026-01-02
-- Description: Adds sorting capability to the explore_opportunities RPC function
--              to support sorting by proximity, recency, or urgency

-- Drop existing function
DROP FUNCTION IF EXISTS public.explore_opportunities(double precision, double precision, integer, integer[], date, date);

-- Recreate explore_opportunities function with sort parameter
CREATE OR REPLACE FUNCTION public.explore_opportunities(
    p_lat double precision DEFAULT NULL,
    p_long double precision DEFAULT NULL,
    p_max_distance integer DEFAULT NULL,
    p_requirements integer[] DEFAULT NULL,
    p_start_date date DEFAULT NULL,
    p_end_date date DEFAULT NULL,
    p_sort_mode text DEFAULT 'proximity' -- 'proximity', 'recent', or 'urgent'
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
                -- Sort by created_at (newest first)
                o.created_at
        END DESC NULLS LAST,
        CASE 
            WHEN p_sort_mode = 'urgent' THEN
                -- Sort by start_date (soonest first), fallback to created_at
                COALESCE(o.start_date, o.created_at::date)
        END ASC NULLS LAST,
        CASE 
            WHEN p_sort_mode = 'proximity' OR p_sort_mode IS NULL THEN
                -- Default: 'proximity' - sort by distance (closest first)
                -- If no location, sort by created_at (newest first)
                CASE 
                    WHEN p_lat IS NOT NULL AND p_long IS NOT NULL THEN
                        ST_Distance(
                            o.location_geography,
                            ST_SetSRID(ST_MakePoint(p_long, p_lat), 4326)::geography
                        )
                    ELSE 0
                END
        END ASC NULLS LAST,
        -- Secondary sort: always by created_at (newest first) for proximity when distances are equal
        CASE 
            WHEN p_sort_mode = 'proximity' OR p_sort_mode IS NULL THEN
                o.created_at
        END DESC NULLS LAST;
END;
$$;

