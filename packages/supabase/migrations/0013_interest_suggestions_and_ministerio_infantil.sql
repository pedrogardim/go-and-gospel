-- Curated interest: Ministerio Infantil
-- Plus optional user suggestions ("Otro") reviewed by admins before becoming skills.

INSERT INTO public.volunteer_skills (skill_name, icon, color, category)
VALUES ('Ministerio Infantil', 'human-child', 'green', 'children-family')
ON CONFLICT (skill_name) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.interest_suggestions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    suggested_name VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by UUID REFERENCES public.users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_interest_suggestions_status
ON public.interest_suggestions(status);

CREATE INDEX IF NOT EXISTS idx_interest_suggestions_user
ON public.interest_suggestions(user_id);

ALTER TABLE public.interest_suggestions ENABLE ROW LEVEL SECURITY;

-- Authenticated users can submit suggestions for themselves
CREATE POLICY "Users can insert own interest suggestions"
ON public.interest_suggestions
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can read their own suggestions
CREATE POLICY "Users can read own interest suggestions"
ON public.interest_suggestions
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.is_super_admin(auth.uid()));

-- Super admins can update suggestions (approve/reject)
CREATE POLICY "Super admins can update interest suggestions"
ON public.interest_suggestions
FOR UPDATE
TO authenticated
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

-- Super admins can delete suggestions
CREATE POLICY "Super admins can delete interest suggestions"
ON public.interest_suggestions
FOR DELETE
TO authenticated
USING (public.is_super_admin(auth.uid()));
