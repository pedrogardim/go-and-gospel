-- DEPRECATED: This schema is obsolete and replaced by 0002_new_schema.sql
-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.connection (
  id integer NOT NULL DEFAULT nextval('submision_id_seq'::regclass),
  status character varying DEFAULT 'pending'::character varying,
  created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  user1_id uuid,
  user2_id uuid,
  mission_id integer,
  CONSTRAINT connection_pkey PRIMARY KEY (id),
  CONSTRAINT connection_mission_id_fkey FOREIGN KEY (mission_id) REFERENCES public.mission(id),
  CONSTRAINT connection_user1_fkey FOREIGN KEY (user1_id) REFERENCES auth.users(id),
  CONSTRAINT connection_user1_fkey1 FOREIGN KEY (user1_id) REFERENCES public.user_profile(user_id),
  CONSTRAINT connection_user2_fkey FOREIGN KEY (user2_id) REFERENCES auth.users(id),
  CONSTRAINT connection_user2_fkey1 FOREIGN KEY (user2_id) REFERENCES public.user_profile(user_id)
);
CREATE TABLE public.favorite (
  mission_id integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  user_id uuid NOT NULL,
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  CONSTRAINT favorite_pkey PRIMARY KEY (id),
  CONSTRAINT favorite_mission_id_fkey FOREIGN KEY (mission_id) REFERENCES public.mission(id),
  CONSTRAINT favorite_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.feedback (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  user_id uuid NOT NULL,
  target_user_id uuid NOT NULL,
  title text,
  description text NOT NULL,
  rating integer,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  mission_id integer,
  CONSTRAINT feedback_pkey PRIMARY KEY (id),
  CONSTRAINT feedback_mission_id_fkey FOREIGN KEY (mission_id) REFERENCES public.mission(id),
  CONSTRAINT feedback_target_user_id_fkey FOREIGN KEY (target_user_id) REFERENCES public.user_profile(user_id),
  CONSTRAINT feedback_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.user_profile(user_id)
);
CREATE TABLE public.interest (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  slug text,
  icon text,
  color text,
  category text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  order integer,
  CONSTRAINT interest_pkey PRIMARY KEY (id)
);
CREATE TABLE public.interest_translations (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  interest_id bigint NOT NULL,
  language text,
  text text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT interest_translations_pkey PRIMARY KEY (id),
  CONSTRAINT interest_translations_interest_id_fkey FOREIGN KEY (interest_id) REFERENCES public.interest(id)
);
CREATE TABLE public.message (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  user_id uuid NOT NULL,
  connection_id bigint NOT NULL,
  text text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT message_pkey PRIMARY KEY (id),
  CONSTRAINT message_connection_id_fkey FOREIGN KEY (connection_id) REFERENCES public.connection(id),
  CONSTRAINT message_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.ministry_type (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  slug text,
  icon text,
  color text,
  category text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  order bigint,
  CONSTRAINT ministry_type_pkey PRIMARY KEY (id)
);
CREATE TABLE public.ministry_type_translations (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  ministry_type_id bigint NOT NULL,
  language text,
  text text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT ministry_type_translations_pkey PRIMARY KEY (id),
  CONSTRAINT ministry_type_translations_interest_id_fkey FOREIGN KEY (ministry_type_id) REFERENCES public.interest(id),
  CONSTRAINT ministry_type_translations_ministry_type_id_fkey FOREIGN KEY (ministry_type_id) REFERENCES public.ministry_type(id)
);
CREATE TABLE public.mission (
  id integer NOT NULL DEFAULT nextval('volunteer_need_id_seq'::regclass),
  title text NOT NULL,
  description text NOT NULL,
  quantity integer,
  start_date date,
  end_date date,
  created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  location USER-DEFINED NOT NULL,
  categories ARRAY,
  duration bigint,
  images ARRAY,
  location_name text,
  approved boolean NOT NULL DEFAULT check_user_activation(),
  active boolean NOT NULL DEFAULT true,
  created_by uuid,
  country text,
  contact_name text,
  contact_email text,
  contact_phone text,
  CONSTRAINT mission_pkey PRIMARY KEY (id),
  CONSTRAINT mission_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id),
  CONSTRAINT mission_created_by_fkey1 FOREIGN KEY (created_by) REFERENCES public.user_profile(user_id)
);
CREATE TABLE public.user_profile (
  id integer NOT NULL DEFAULT nextval('ministry_id_seq'::regclass),
  user_id uuid NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL,
  images ARRAY NOT NULL,
  created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  is_verified boolean NOT NULL DEFAULT false,
  type text,
  interests ARRAY,
  CONSTRAINT user_profile_pkey PRIMARY KEY (id, user_id),
  CONSTRAINT ministry_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.user_role (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  user_id uuid,
  role text DEFAULT ''::text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT user_role_pkey PRIMARY KEY (id),
  CONSTRAINT user_role_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.user_verification_code (
  user_id uuid NOT NULL UNIQUE,
  verification_code_id bigint,
  created_at timestamp with time zone DEFAULT now(),
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  CONSTRAINT user_verification_code_pkey PRIMARY KEY (id),
  CONSTRAINT user_verification_code_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.user_profile(user_id),
  CONSTRAINT user_verification_code_verification_code_id_fkey FOREIGN KEY (verification_code_id) REFERENCES public.verification_code(id)
);
CREATE TABLE public.verification_code (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  description text,
  code text DEFAULT md5((random())::text) UNIQUE,
  user_id uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  usage_limit bigint,
  CONSTRAINT verification_code_pkey PRIMARY KEY (id),
  CONSTRAINT verification_code_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);