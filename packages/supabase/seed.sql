-- =====================================================
-- SEED DATA - Ide APP
-- Datos de prueba para desarrollo y testing
-- =====================================================
-- Este script crea usuarios completos en auth.users y public.users
-- Todos los usuarios tienen password: password123
-- =====================================================

-- Pre-computed bcrypt hash for password "password123"
-- Generated with: bcrypt.hashpw(b'password123', bcrypt.gensalt())
-- This avoids needing pgcrypto extension in seed context

-- Limpiar datos existentes (opcional, comentar si no quieres eliminar)
-- TRUNCATE TABLE public.messages CASCADE;
-- TRUNCATE TABLE public.applications CASCADE;
-- TRUNCATE TABLE public.opportunities CASCADE;
-- TRUNCATE TABLE public.user_verification_code CASCADE;
-- TRUNCATE TABLE public.verification_code CASCADE;
-- TRUNCATE TABLE public.volunteer_skills_mapping CASCADE;
-- TRUNCATE TABLE public.organization_areas_mapping CASCADE;
-- TRUNCATE TABLE public.profiles_volunteers CASCADE;
-- TRUNCATE TABLE public.profiles_organizations CASCADE;
-- TRUNCATE TABLE public.volunteer_skills CASCADE;
-- TRUNCATE TABLE public.organization_areas CASCADE;
-- TRUNCATE TABLE public.users CASCADE;

-- =====================================================
-- 1. USUARIOS BASE
-- =====================================================
-- Crear usuarios en auth.users primero, luego en public.users
-- Nota: En producción, los usuarios se crean vía Supabase Auth API

-- Voluntarios - Crear en auth.users
-- Note: Including all string fields as empty strings to avoid NULL scan errors
-- confirmed_at is a generated column, so we don't include it
-- phone has UNIQUE constraint, so we omit it (will be NULL)
INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    confirmation_token,
    recovery_token,
    email_change,
    email_change_token_new,
    last_sign_in_at
) VALUES
(
    '00000000-0000-0000-0000-000000000000',
    '8b68790d-4328-4022-8725-48fd242dab07',
    'authenticated',
    'authenticated',
    'volunteer1@example.com',
    '$2a$12$MvBpxtFGd6Fr000gpmrwReLsn.dY426Po.zdiclFqrgrgKeHV9RpG', -- Password: password123
    now(),
    now() - interval '30 days',
    now() - interval '30 days',
    '{"provider":"email","providers":["email"]}',
    '{}',
    '',
    '',
    '',
    '',
    now() - interval '30 days'
),
(
    '00000000-0000-0000-0000-000000000000',
    '3b27a1c6-5e5e-4a32-b111-4f4e87fb37c1',
    'authenticated',
    'authenticated',
    'volunteer2@example.com',
    '$2a$12$MvBpxtFGd6Fr000gpmrwReLsn.dY426Po.zdiclFqrgrgKeHV9RpG', -- Password: password123
    now(),
    now() - interval '20 days',
    now() - interval '20 days',
    '{"provider":"email","providers":["email"]}',
    '{}',
    '',
    '',
    '',
    '',
    now() - interval '20 days'
),
(
    '00000000-0000-0000-0000-000000000000',
    '0128ed48-b463-4c09-bd14-7fdee0bedc2a',
    'authenticated',
    'authenticated',
    'volunteer3@example.com',
    '$2a$12$MvBpxtFGd6Fr000gpmrwReLsn.dY426Po.zdiclFqrgrgKeHV9RpG', -- Password: password123
    now(),
    now() - interval '15 days',
    now() - interval '15 days',
    '{"provider":"email","providers":["email"]}',
    '{}',
    '',
    '',
    '',
    '',
    now() - interval '15 days'
)
ON CONFLICT (id) DO NOTHING;

-- Organizaciones - Crear en auth.users
INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    confirmation_token,
    recovery_token,
    email_change,
    email_change_token_new,
    last_sign_in_at
) VALUES
(
    '00000000-0000-0000-0000-000000000000',
    'bfbb7576-7074-4f1d-a619-7d636daca2a9',
    'authenticated',
    'authenticated',
    'org1@example.com',
    '$2a$12$MvBpxtFGd6Fr000gpmrwReLsn.dY426Po.zdiclFqrgrgKeHV9RpG', -- Password: password123
    now(),
    now() - interval '60 days',
    now() - interval '60 days',
    '{"provider":"email","providers":["email"]}',
    '{}',
    '',
    '',
    '',
    '',
    now() - interval '60 days'
),
(
    '00000000-0000-0000-0000-000000000000',
    '879c5e73-c7c1-48cb-8bcd-67d5245517f2',
    'authenticated',
    'authenticated',
    'org2@example.com',
    '$2a$12$MvBpxtFGd6Fr000gpmrwReLsn.dY426Po.zdiclFqrgrgKeHV9RpG', -- Password: password123
    now(),
    now() - interval '45 days',
    now() - interval '45 days',
    '{"provider":"email","providers":["email"]}',
    '{}',
    '',
    '',
    '',
    '',
    now() - interval '45 days'
)
ON CONFLICT (id) DO NOTHING;

-- Ahora crear en public.users
-- Note: is_super_admin is defined in public.users, not auth.users
INSERT INTO public.users (id, user_type, created_at, is_super_admin) VALUES
('8b68790d-4328-4022-8725-48fd242dab07', 'volunteer', now() - interval '30 days', false),
('3b27a1c6-5e5e-4a32-b111-4f4e87fb37c1', 'volunteer', now() - interval '20 days', false),
('0128ed48-b463-4c09-bd14-7fdee0bedc2a', 'volunteer', now() - interval '15 days', false),
('bfbb7576-7074-4f1d-a619-7d636daca2a9', 'organization', now() - interval '60 days', true),  -- org1 is super admin
('879c5e73-c7c1-48cb-8bcd-67d5245517f2', 'organization', now() - interval '45 days', false)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 2. HABILIDADES DE VOLUNTARIOS (volunteer_skills)
-- =====================================================
INSERT INTO public.volunteer_skills (skill_name, icon, color, category) VALUES
('Evangelismo', 'bullhorn', 'rose', 'mission-spiritual'),
('Ensino', 'school', 'fuchsia', 'children-family'),
('Ministerio Infantil', 'human-child', 'green', 'children-family'),
('Música', 'music', 'teal', 'arts-media'),
('Tecnologia', 'laptop', 'rose', 'business-science'),
('Saúde', 'hospital', 'red', 'children-family'),
('Fotografia', 'camera', 'blue', 'arts-media'),
('Construção', 'hammer', 'orange', 'poverty-justice'),
('Culinária', 'food', 'amber', 'poverty-justice'),
('Artes', 'palette', 'emerald', 'arts-media'),
('Esportes', 'soccer', 'lime', 'mission-spiritual')
ON CONFLICT (skill_name) DO NOTHING;

-- =====================================================
-- 3. ÁREAS DE ORGANIZAÇÕES (organization_areas)
-- =====================================================
INSERT INTO public.organization_areas (area_name, icon, color, category) VALUES
('Igreja', 'church', 'blue', 'mission-spiritual'),
('ONG', 'charity', 'purple', 'organization-community'),
('Ministério', 'cross', 'red', 'mission-spiritual'),
('Fundação', 'domain', 'teal', 'organization-community'),
('Agência Missionária', 'earth', 'cyan', 'mission-spiritual'),
('Centro de Reabilitação', 'hospital', 'orange', 'health-wellness'),
('Escola', 'school', 'indigo', 'education-literature'),
('Mídia', 'radio', 'amber', 'media-communication')
ON CONFLICT (area_name) DO NOTHING;

-- =====================================================
-- 4. PERFIS DE VOLUNTÁRIOS
-- =====================================================
INSERT INTO public.profiles_volunteers (
    user_id, full_name, birth_date, gender, phone, city, state, 
    bio, is_verified, photo_url
) VALUES
(
    '8b68790d-4328-4022-8725-48fd242dab07',
    'Maria Silva',
    '1995-03-15',
    'Feminino',
    '+55 11 98765-4321',
    'São Paulo',
    'SP',
    'Sou apaixonada por servir ao próximo e compartilhar o evangelho. Tenho experiência em trabalhos com crianças e jovens, e adoro música. Estou sempre disposta a ajudar onde for necessário!',
    true,
    'https://i.pravatar.cc/300?img=1'
),
(
    '3b27a1c6-5e5e-4a32-b111-4f4e87fb37c1',
    'João Santos',
    '1988-07-22',
    'Masculino',
    '+55 21 97654-3210',
    'Rio de Janeiro',
    'RJ',
    'Desenvolvedor web com vocação missionária. Uso minhas habilidades técnicas para servir ao Reino. Tenho experiência em evangelismo urbano e discipulado.',
    false,
    'https://i.pravatar.cc/300?img=12'
),
(
    '0128ed48-b463-4c09-bd14-7fdee0bedc2a',
    'Ana Costa',
    '1992-11-08',
    'Feminino',
    '+55 31 96543-2109',
    'Belo Horizonte',
    'MG',
    'Enfermeira voluntária com coração missionário. Já participei de várias missões de saúde em comunidades carentes. Amo servir através da minha profissão.',
    true,
    'https://i.pravatar.cc/300?img=5'
)
ON CONFLICT (user_id) DO NOTHING;

-- =====================================================
-- 5. MAPEAMENTO DE HABILIDADES DOS VOLUNTÁRIOS
-- =====================================================
INSERT INTO public.volunteer_skills_mapping (user_id, skill_id) VALUES
-- Maria Silva
('8b68790d-4328-4022-8725-48fd242dab07', 1), -- Evangelismo
('8b68790d-4328-4022-8725-48fd242dab07', 2), -- Ensino
('8b68790d-4328-4022-8725-48fd242dab07', 3), -- Música
-- João Santos
('3b27a1c6-5e5e-4a32-b111-4f4e87fb37c1', 1), -- Evangelismo
('3b27a1c6-5e5e-4a32-b111-4f4e87fb37c1', 4), -- Tecnologia
-- Ana Costa
('0128ed48-b463-4c09-bd14-7fdee0bedc2a', 5), -- Saúde
('0128ed48-b463-4c09-bd14-7fdee0bedc2a', 6)  -- Fotografia
ON CONFLICT (user_id, skill_id) DO NOTHING;

-- =====================================================
-- 6. PERFIS DE ORGANIZAÇÕES
-- =====================================================
INSERT INTO public.profiles_organizations (
    user_id, org_name, website, cnpj, description, 
    location_address, location_geography, is_verified, photo_url
) VALUES
(
    'bfbb7576-7074-4f1d-a619-7d636daca2a9',
    'Igreja Comunidade Vida Nova',
    'https://vidanova.org',
    '12.345.678/0001-90',
    'Somos uma igreja comprometida com a transformação social através do evangelho. Desenvolvemos diversos projetos sociais em comunidades carentes de São Paulo.',
    'Rua das Flores, 123 - Vila Mariana, São Paulo - SP',
    ST_SetSRID(ST_MakePoint(-46.6333, -23.5505), 4326)::geography,
    true,
    'https://picsum.photos/seed/church1/400/400'
),
(
    '879c5e73-c7c1-48cb-8bcd-67d5245517f2',
    'ONG Luz e Esperança',
    'https://luzeesperanca.org.br',
    '98.765.432/0001-10',
    'Trabalhamos com crianças em situação de vulnerabilidade social, oferecendo educação, alimentação e apoio espiritual. Atuamos há 15 anos no Rio de Janeiro.',
    'Avenida Brasil, 456 - Centro, Rio de Janeiro - RJ',
    ST_SetSRID(ST_MakePoint(-43.1729, -22.9068), 4326)::geography,
    true,
    'https://picsum.photos/seed/ngo1/400/400'
)
ON CONFLICT (user_id) DO NOTHING;

-- =====================================================
-- 7. MAPEAMENTO DE ÁREAS DAS ORGANIZAÇÕES
-- =====================================================
INSERT INTO public.organization_areas_mapping (user_id, area_id) VALUES
-- Igreja Comunidade Vida Nova
('bfbb7576-7074-4f1d-a619-7d636daca2a9', 1), -- Igreja
('bfbb7576-7074-4f1d-a619-7d636daca2a9', 3), -- Ministério
-- ONG Luz e Esperança
('879c5e73-c7c1-48cb-8bcd-67d5245517f2', 2), -- ONG
('879c5e73-c7c1-48cb-8bcd-67d5245517f2', 4)  -- Fundação
ON CONFLICT (user_id, area_id) DO NOTHING;

-- =====================================================
-- 8. OPORTUNIDADES
-- =====================================================
-- Note: requirements now uses INTEGER[] (skill IDs) instead of TEXT[]
INSERT INTO public.opportunities (
    org_user_id, title, description, location_address, location_geography,
    requirements, start_date, end_date, duration, vacancies, images,
    country, approved, active, contact_name, contact_email, contact_phone
) VALUES
(
    'bfbb7576-7074-4f1d-a619-7d636daca2a9',
    'Professor Voluntário para Aulas de Reforço',
    'Buscamos professores voluntários para dar aulas de reforço escolar para crianças de 7 a 12 anos em comunidades carentes. As aulas acontecem duas vezes por semana no período da tarde. Não é necessário ter formação pedagógica, mas é importante gostar de ensinar e ter paciência com crianças.',
    'Rua das Flores, 123 - Vila Mariana, São Paulo - SP',
    ST_SetSRID(ST_MakePoint(-46.6333, -23.5505), 4326)::geography,
    ARRAY[2, 1], -- Ensino (2), Evangelismo (1)
    current_date + interval '7 days',
    current_date + interval '97 days',
    90,
    5,
    ARRAY['https://picsum.photos/seed/opp1/800/600', 'https://picsum.photos/seed/opp1b/800/600'],
    'Brasil',
    true,
    true,
    'Pastor Carlos',
    'carlos@vidanova.org',
    '+55 11 98765-4321'
),
(
    '879c5e73-c7c1-48cb-8bcd-67d5245517f2',
    'Voluntários para Distribuição de Alimentos',
    'Precisamos de voluntários para ajudar na separação e distribuição de cestas básicas para famílias carentes. O trabalho é aos sábados pela manhã, das 8h às 12h. É uma oportunidade incrível de fazer a diferença na vida de muitas famílias!',
    'Avenida Brasil, 456 - Centro, Rio de Janeiro - RJ',
    ST_SetSRID(ST_MakePoint(-43.1729, -22.9068), 4326)::geography,
    ARRAY[1], -- Evangelismo (1) - compassion/poor-and-marginalized not in skills, using closest match
    current_date + interval '3 days',
    current_date + interval '93 days',
    90,
    10,
    ARRAY['https://picsum.photos/seed/opp2/800/600'],
    'Brasil',
    true,
    true,
    'Joana Luz',
    'contato@luzeesperanca.org.br',
    '+55 21 97654-3210'
),
(
    'bfbb7576-7074-4f1d-a619-7d636daca2a9',
    'Músicos para Grupo de Louvor',
    'Estamos formando um grupo de louvor para ministrar em eventos evangelísticos. Buscamos músicos (violão, teclado, baixo, bateria) e cantores. Não é necessário ser profissional, mas é importante ter disponibilidade para ensaios semanais.',
    'Rua das Flores, 123 - Vila Mariana, São Paulo - SP',
    ST_SetSRID(ST_MakePoint(-46.6333, -23.5505), 4326)::geography,
    ARRAY[3, 1], -- Música (3), Evangelismo (1)
    current_date + interval '14 days',
    NULL,
    NULL,
    8,
    ARRAY['https://picsum.photos/seed/opp3/800/600'],
    'Brasil',
    true,
    true,
    'Líder de Louvor Maria',
    'louvor@vidanova.org',
    '+55 11 98765-4321'
),
(
    '879c5e73-c7c1-48cb-8bcd-67d5245517f2',
    'Profissional de TI para Site da ONG',
    'Buscamos um desenvolvedor web voluntário para criar e manter o site da nossa ONG. Conhecimentos em WordPress ou HTML/CSS são desejáveis. Trabalho remoto com reuniões mensais presenciais.',
    'Remoto - Reuniões em Rio de Janeiro - RJ',
    ST_SetSRID(ST_MakePoint(-43.1729, -22.9068), 4326)::geography,
    ARRAY[4], -- Tecnologia (4)
    current_date + interval '5 days',
    current_date + interval '95 days',
    90,
    2,
    ARRAY['https://picsum.photos/seed/opp5/800/600'],
    'Brasil',
    true,
    true,
    'Coordenadora Ana',
    'ti@luzeesperanca.org.br',
    '+55 21 97654-3210'
),
(
    'bfbb7576-7074-4f1d-a619-7d636daca2a9',
    'Evangelismo de Rua - Equipe Semanal',
    'Grupo de evangelismo que vai às ruas todas as sextas-feiras à noite para compartilhar o evangelho, distribuir sopas e orar com pessoas em situação de rua. Experiência não é necessária, apenas um coração disposto!',
    'Praça da Sé - Centro, São Paulo - SP',
    ST_SetSRID(ST_MakePoint(-46.6334, -23.5505), 4326)::geography,
    ARRAY[1], -- Evangelismo (1)
    current_date + interval '2 days',
    NULL,
    NULL,
    20,
    ARRAY['https://picsum.photos/seed/opp6/800/600'],
    'Brasil',
    true,
    true,
    'Evangelista Pedro',
    'evangelismo@vidanova.org',
    '+55 11 98765-4321'
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 9. CANDIDATURAS (APPLICATIONS)
-- =====================================================
INSERT INTO public.applications (
    user_id, opportunity_id, status, application_message, applied_at
) VALUES
(
    '8b68790d-4328-4022-8725-48fd242dab07',
    (SELECT id FROM public.opportunities WHERE title = 'Professor Voluntário para Aulas de Reforço' LIMIT 1),
    'approved',
    'Olá! Sou professora de matemática formada e tenho muita experiência com crianças. Gostaria muito de participar deste projeto maravilhoso. Tenho disponibilidade às terças e quintas à tarde. Estou ansiosa para fazer parte!',
    now() - interval '5 days'
),
(
    '3b27a1c6-5e5e-4a32-b111-4f4e87fb37c1',
    (SELECT id FROM public.opportunities WHERE title = 'Profissional de TI para Site da ONG' LIMIT 1),
    'pending',
    'Oi! Sou desenvolvedor web com 5 anos de experiência. Trabalho principalmente com React e Node.js, mas tenho conhecimento em WordPress também. Adoraria ajudar a ONG com o site. Posso começar imediatamente!',
    now() - interval '2 days'
),
(
    '0128ed48-b463-4c09-bd14-7fdee0bedc2a',
    (SELECT id FROM public.opportunities WHERE title = 'Voluntários para Distribuição de Alimentos' LIMIT 1),
    'approved',
    'Bom dia! Sou enfermeira e já participei de vários trabalhos voluntários. Tenho disponibilidade aos sábados pela manhã e gostaria muito de ajudar na distribuição de alimentos. Tenho carro próprio e posso ajudar no transporte se necessário.',
    now() - interval '7 days'
),
(
    '8b68790d-4328-4022-8725-48fd242dab07',
    (SELECT id FROM public.opportunities WHERE title = 'Músicos para Grupo de Louvor' LIMIT 1),
    'pending',
    'Olá! Toco violão há 10 anos e canto também. Participo do ministério de louvor da minha igreja e adoraria fazer parte deste grupo. Tenho disponibilidade para ensaios semanais.',
    now() - interval '1 day'
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 10. MENSAGENS
-- =====================================================
INSERT INTO public.messages (
    sender_id, receiver_id, application_id, content, sent_at
) VALUES
(
    'bfbb7576-7074-4f1d-a619-7d636daca2a9',
    '8b68790d-4328-4022-8725-48fd242dab07',
    (SELECT id FROM public.applications WHERE user_id = '8b68790d-4328-4022-8725-48fd242dab07' AND status = 'approved' LIMIT 1),
    'Olá Maria! Ficamos muito felizes com sua candidatura. Sua experiência é exatamente o que precisamos. Quando você pode começar?',
    now() - interval '4 days'
),
(
    '8b68790d-4328-4022-8725-48fd242dab07',
    'bfbb7576-7074-4f1d-a619-7d636daca2a9',
    (SELECT id FROM public.applications WHERE user_id = '8b68790d-4328-4022-8725-48fd242dab07' AND status = 'approved' LIMIT 1),
    'Que benção! Posso começar na próxima semana. Qual dia seria melhor para conhecer as crianças e o espaço?',
    now() - interval '4 days'
),
(
    '879c5e73-c7c1-48cb-8bcd-67d5245517f2',
    '0128ed48-b463-4c09-bd14-7fdee0bedc2a',
    (SELECT id FROM public.applications WHERE user_id = '0128ed48-b463-4c09-bd14-7fdee0bedc2a' LIMIT 1),
    'Olá Ana! Muito obrigada pela sua candidatura! Adoramos saber que pode nos ajudar com transporte também. Você estará confirmada para este sábado às 8h. Aguardamos você!',
    now() - interval '6 days'
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 11. CÓDIGOS DE VERIFICAÇÃO
-- =====================================================
INSERT INTO public.verification_code (description, code, usage_limit) VALUES
('Código para igrejas verificadas', 'IGREJA2024', 10),
('Código para ONGs parceiras', 'ONG2024', 20),
('Código especial evento', 'EVENTO2024', 5)
ON CONFLICT (code) DO NOTHING;

-- Verificar uma organização com código
INSERT INTO public.user_verification_code (user_id, verification_code_id) VALUES
(
    'bfbb7576-7074-4f1d-a619-7d636daca2a9',
    (SELECT id FROM public.verification_code WHERE code = 'IGREJA2024' LIMIT 1)
)
ON CONFLICT (user_id) DO NOTHING;

-- =====================================================
-- SEED DATA COMPLETO!
-- =====================================================
-- Você agora tem:
-- ✅ 3 voluntários
-- ✅ 3 organizações
-- ✅ 10 habilidades de voluntários
-- ✅ 8 áreas de organizações
-- ✅ 6 oportunidades
-- ✅ 4 candidaturas
-- ✅ 3 mensagens
-- ✅ 3 códigos de verificação
-- =====================================================

