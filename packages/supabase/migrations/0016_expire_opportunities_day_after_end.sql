-- Hide event announcements from public explore the day after end_date.
-- José / product: carteles caducan al día siguiente de que termina el evento.
-- Continuous opportunities (end_date IS NULL) stay listed while active.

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
        -- Still visible on end_date; taken down starting the next calendar day
        AND (o.end_date IS NULL OR o.end_date >= CURRENT_DATE)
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
        AND (o.end_date IS NULL OR o.end_date >= CURRENT_DATE)
        AND ST_Within(
            o.location_geography::geometry,
            ST_MakeEnvelope(min_long, min_lat, max_long, max_lat, 4326)
        );
END;
$$;

-- Optional helper for cron / ops: mark expired events inactive the day after they end
CREATE OR REPLACE FUNCTION public.deactivate_expired_opportunities()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    affected integer;
BEGIN
    UPDATE public.opportunities
    SET active = false,
        updated_at = now()
    WHERE active = true
      AND end_date IS NOT NULL
      AND end_date < CURRENT_DATE;

    GET DIAGNOSTICS affected = ROW_COUNT;
    RETURN affected;
END;
$$;

COMMENT ON FUNCTION public.deactivate_expired_opportunities() IS
  'Sets active=false for opportunities whose end_date is before today (day after the event).';
