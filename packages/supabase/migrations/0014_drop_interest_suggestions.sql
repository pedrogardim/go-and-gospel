-- Remove interest suggestion flow; keep curated skills (including Ministerio Infantil).

DROP POLICY IF EXISTS "Users can insert own interest suggestions" ON public.interest_suggestions;
DROP POLICY IF EXISTS "Users can read own interest suggestions" ON public.interest_suggestions;
DROP POLICY IF EXISTS "Super admins can update interest suggestions" ON public.interest_suggestions;
DROP POLICY IF EXISTS "Super admins can delete interest suggestions" ON public.interest_suggestions;

DROP INDEX IF EXISTS idx_interest_suggestions_status;
DROP INDEX IF EXISTS idx_interest_suggestions_user;

DROP TABLE IF EXISTS public.interest_suggestions;
