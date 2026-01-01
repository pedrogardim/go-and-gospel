-- Extensões necessárias para UUID, PostGIS (geolocalização) e pgcrypto (password hashing)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabela de Usuários (referencia auth.users do Supabase)
-- Esta tabela é uma extensão do auth.users do Supabase
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('volunteer', 'organization')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- Perfis de Voluntários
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

-- Habilidades disponíveis
CREATE TABLE public.volunteer_skills (
    id SERIAL PRIMARY KEY,
    skill_name VARCHAR(100) UNIQUE NOT NULL,
    icon TEXT,
    color TEXT,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Mapeamento habilidades dos voluntários
CREATE TABLE public.volunteer_skills_mapping (
    user_id UUID REFERENCES public.profiles_volunteers(user_id) ON DELETE CASCADE,
    skill_id INT REFERENCES public.volunteer_skills(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, skill_id)
);

-- Disponibilidade dos voluntários
CREATE TABLE public.availability (
    user_id UUID REFERENCES public.profiles_volunteers(user_id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK(day_of_week >= 0 AND day_of_week <= 6),
    period VARCHAR(15) NOT NULL CHECK (period IN ('morning', 'afternoon', 'evening')),
    PRIMARY KEY (user_id, day_of_week, period)
);

-- Perfis de Organizações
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

-- Áreas de atuação ministerial das organizações
CREATE TABLE public.organization_areas (
    id SERIAL PRIMARY KEY,
    area_name VARCHAR(100) UNIQUE NOT NULL,
    icon TEXT,
    color TEXT,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Mapeamento áreas das organizações
CREATE TABLE public.organization_areas_mapping (
    user_id UUID REFERENCES public.profiles_organizations(user_id) ON DELETE CASCADE,
    area_id INT REFERENCES public.organization_areas(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, area_id)
);

-- Documentos da organização/usuário
CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    file_url TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Oportunidades criadas pelas organizações
CREATE TABLE public.opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_user_id UUID REFERENCES public.profiles_organizations(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    location_address TEXT,
    location_geography geography(Point, 4326),
    requirements TEXT[],
    start_date DATE,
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

-- Candidaturas de voluntários às oportunidades
CREATE TABLE public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles_volunteers(user_id) ON DELETE CASCADE,
    opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied')),
    application_message TEXT,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Mensagens entre usuários (relacionadas a candidaturas)
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    receiver_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    read_at TIMESTAMP WITH TIME ZONE
);

-- Códigos de verificación para organizações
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

-- Relação entre usuários e códigos de verificação
CREATE TABLE public.user_verification_code (
    id BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    verification_code_id BIGINT REFERENCES public.verification_code(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT user_verification_code_pkey PRIMARY KEY (id),
    CONSTRAINT user_verification_code_user_id_key UNIQUE (user_id)
);

-- Índices para performance em geolocalização
CREATE INDEX idx_opportunities_location ON public.opportunities USING GIST(location_geography);
CREATE INDEX idx_profiles_organizations_location ON public.profiles_organizations USING GIST(location_geography);

-- Índices adicionais para buscas comuns
CREATE INDEX idx_applications_status ON public.applications(status);
CREATE INDEX idx_applications_user_id ON public.applications(user_id);
CREATE INDEX idx_applications_opportunity_id ON public.applications(opportunity_id);
CREATE INDEX idx_organization_areas_mapping_area_id ON public.organization_areas_mapping(area_id);
CREATE INDEX idx_volunteer_skills_mapping_skill_id ON public.volunteer_skills_mapping(skill_id);
CREATE INDEX idx_opportunities_org_user_id ON public.opportunities(org_user_id);
CREATE INDEX idx_opportunities_approved_active ON public.opportunities(approved, active);
CREATE INDEX idx_messages_application_id ON public.messages(application_id);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualizar updated_at
CREATE TRIGGER update_profiles_volunteers_updated_at BEFORE UPDATE ON public.profiles_volunteers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_organizations_updated_at BEFORE UPDATE ON public.profiles_organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_opportunities_updated_at BEFORE UPDATE ON public.opportunities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON public.applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Índices para verification codes
CREATE INDEX idx_verification_code_code ON public.verification_code(code);
CREATE INDEX idx_user_verification_code_user_id ON public.user_verification_code(user_id);

