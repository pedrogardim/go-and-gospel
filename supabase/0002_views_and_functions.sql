-- Vistas e Funções RPC para o novo schema

-- Vista para oportunidades com dados relacionados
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

-- Função para explorar oportunidades com filtros
CREATE OR REPLACE FUNCTION public.explore_opportunities(
    p_lat double precision DEFAULT NULL,
    p_long double precision DEFAULT NULL,
    p_max_distance integer DEFAULT NULL,
    p_requirements text[] DEFAULT NULL,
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
    requirements text[],
    start_date date,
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

-- Função para obter oportunidades em uma área visível do mapa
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
    requirements text[],
    start_date date,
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

-- Função para contar candidaturas por oportunidade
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

-- Função para verificar se um usuário já aplicou para uma oportunidade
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

-- Função para verificar usuário com código de verificação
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
    -- Verificar que el código existe y está activo
    SELECT id, usage_limit
    INTO v_code_id, v_usage_limit
    FROM public.verification_code
    WHERE code = p_verification_code;
    
    IF v_code_id IS NULL THEN
        RETURN 'INVALID_CODE';
    END IF;
    
    -- Verificar el límite de uso si existe
    IF v_usage_limit IS NOT NULL THEN
        SELECT COUNT(*)
        INTO v_usage_count
        FROM public.user_verification_code
        WHERE verification_code_id = v_code_id;
        
        IF v_usage_count >= v_usage_limit THEN
            RETURN 'CODE_LIMIT_REACHED';
        END IF;
    END IF;
    
    -- Verificar que el usuario no haya usado un código antes
    IF EXISTS (
        SELECT 1
        FROM public.user_verification_code
        WHERE user_id = p_user_id
    ) THEN
        RETURN 'USER_ALREADY_VERIFIED';
    END IF;
    
    -- Registrar el uso del código
    INSERT INTO public.user_verification_code (user_id, verification_code_id)
    VALUES (p_user_id, v_code_id);
    
    -- Marcar el perfil como verificado
    -- Intentar actualizar primero el perfil de volunteer
    UPDATE public.profiles_volunteers
    SET is_verified = true
    WHERE user_id = p_user_id;
    
    -- Si no es volunteer, actualizar organization
    IF NOT FOUND THEN
        UPDATE public.profiles_organizations
        SET is_verified = true
        WHERE user_id = p_user_id;
        
        IF NOT FOUND THEN
            -- Deshacer el registro del código si no se encontró el perfil
            DELETE FROM public.user_verification_code
            WHERE user_id = p_user_id AND verification_code_id = v_code_id;
            
            RETURN 'USER_PROFILE_NOT_FOUND';
        END IF;
    END IF;
    
    RETURN 'SUCCESS';
END;
$$;

