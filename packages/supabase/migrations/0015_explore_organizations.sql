-- Migration: Explore organizations (ministries directory)
-- Adds RPC for searching organizations with geo, areas, verified filter and sort.
-- Also adds a view that exposes lat/long for profile reads.

-- =====================================================
-- 1. View with projected lat/long
-- =====================================================

CREATE OR REPLACE VIEW public.profiles_organizations_view AS
SELECT
    po.user_id,
    po.org_name,
    po.website,
    po.cnpj,
    po.description,
    po.location_address,
    ST_Y(po.location_geography::geometry) AS lat,
    ST_X(po.location_geography::geometry) AS long,
    po.is_verified,
    po.reference_point,
    po.photo_url,
    po.created_at,
    po.updated_at
FROM public.profiles_organizations po;

GRANT SELECT ON public.profiles_organizations_view TO anon, authenticated;

-- Allow public read of org area mappings (needed for directory cards / filters)
DROP POLICY IF EXISTS "Public can read organization areas mapping" ON public.organization_areas_mapping;
CREATE POLICY "Public can read organization areas mapping"
ON public.organization_areas_mapping
FOR SELECT
USING (true);

-- =====================================================
-- 2. explore_organizations RPC
-- =====================================================

CREATE OR REPLACE FUNCTION public.explore_organizations(
    p_lat double precision DEFAULT NULL,
    p_long double precision DEFAULT NULL,
    p_max_distance integer DEFAULT NULL,
    p_search text DEFAULT NULL,
    p_area_ids integer[] DEFAULT NULL,
    p_verified_only boolean DEFAULT false,
    p_sort_mode text DEFAULT 'proximity' -- 'proximity', 'recent', 'name'
)
RETURNS TABLE (
    user_id uuid,
    org_name varchar,
    website text,
    cnpj varchar,
    description text,
    location_address text,
    lat double precision,
    long double precision,
    is_verified boolean,
    reference_point text,
    photo_url text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    distance double precision,
    areas jsonb
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_search text;
BEGIN
    v_search := NULLIF(trim(COALESCE(p_search, '')), '');

    RETURN QUERY
    SELECT
        po.user_id,
        po.org_name,
        po.website,
        po.cnpj,
        po.description,
        po.location_address,
        ST_Y(po.location_geography::geometry) AS lat,
        ST_X(po.location_geography::geometry) AS long,
        po.is_verified,
        po.reference_point,
        po.photo_url,
        po.created_at,
        po.updated_at,
        CASE
            WHEN p_lat IS NOT NULL AND p_long IS NOT NULL AND po.location_geography IS NOT NULL THEN
                ST_Distance(
                    po.location_geography,
                    ST_SetSRID(ST_MakePoint(p_long, p_lat), 4326)::geography
                ) / 1000.0
            ELSE NULL
        END AS distance,
        COALESCE(
            (
                SELECT jsonb_agg(
                    jsonb_build_object(
                        'id', oa.id,
                        'area_name', oa.area_name,
                        'icon', oa.icon,
                        'color', oa.color,
                        'category', oa.category
                    )
                    ORDER BY oa.area_name
                )
                FROM public.organization_areas_mapping oam
                JOIN public.organization_areas oa ON oa.id = oam.area_id
                WHERE oam.user_id = po.user_id
            ),
            '[]'::jsonb
        ) AS areas
    FROM public.profiles_organizations po
    WHERE
        (NOT p_verified_only OR po.is_verified = true)
        AND (
            v_search IS NULL
            OR po.org_name ILIKE '%' || v_search || '%'
            OR COALESCE(po.description, '') ILIKE '%' || v_search || '%'
            OR COALESCE(po.location_address, '') ILIKE '%' || v_search || '%'
        )
        AND (
            p_area_ids IS NULL
            OR EXISTS (
                SELECT 1
                FROM public.organization_areas_mapping oam
                WHERE oam.user_id = po.user_id
                  AND oam.area_id = ANY (p_area_ids)
            )
        )
        AND (
            p_max_distance IS NULL
            OR p_lat IS NULL
            OR p_long IS NULL
            OR (
                po.location_geography IS NOT NULL
                AND ST_DWithin(
                    po.location_geography,
                    ST_SetSRID(ST_MakePoint(p_long, p_lat), 4326)::geography,
                    p_max_distance * 1000
                )
            )
        )
    ORDER BY
        CASE
            WHEN p_sort_mode = 'name' THEN lower(po.org_name)
        END ASC NULLS LAST,
        CASE
            WHEN p_sort_mode = 'recent' THEN po.created_at
        END DESC NULLS LAST,
        CASE
            WHEN p_sort_mode = 'proximity' OR p_sort_mode IS NULL THEN
                CASE
                    WHEN p_lat IS NOT NULL AND p_long IS NOT NULL AND po.location_geography IS NOT NULL THEN
                        ST_Distance(
                            po.location_geography,
                            ST_SetSRID(ST_MakePoint(p_long, p_lat), 4326)::geography
                        )
                    ELSE 999999999
                END
        END ASC NULLS LAST,
        CASE
            WHEN p_sort_mode = 'proximity' OR p_sort_mode IS NULL THEN po.created_at
        END DESC NULLS LAST,
        lower(po.org_name) ASC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.explore_organizations(
    double precision,
    double precision,
    integer,
    text,
    integer[],
    boolean,
    text
) TO anon, authenticated;
