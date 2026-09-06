-- In-app notifications + device push tokens.
-- Notifications are created by a trigger so the recipient can receive them under RLS.

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    type TEXT NOT NULL CHECK (
        type IN (
            'application_received',
            'application_approved',
            'application_denied',
            'application_canceled'
        )
    ),
    application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE,
    opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE SET NULL,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created
ON public.notifications(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
ON public.notifications(user_id)
WHERE read_at IS NULL;

CREATE TABLE IF NOT EXISTS public.device_tokens (
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    platform TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (user_id, token)
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Super admins have full access to notifications" ON public.notifications;
CREATE POLICY "Super admins have full access to notifications"
ON public.notifications FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can read own notifications" ON public.notifications;
CREATE POLICY "Users can read own notifications"
ON public.notifications FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications"
ON public.notifications FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Super admins have full access to device tokens" ON public.device_tokens;
CREATE POLICY "Super admins have full access to device tokens"
ON public.device_tokens FOR ALL
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can manage own device tokens" ON public.device_tokens;
CREATE POLICY "Users can manage own device tokens"
ON public.device_tokens FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.handle_application_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  org_id UUID;
BEGIN
  SELECT org_user_id INTO org_id
  FROM public.opportunities
  WHERE id = NEW.opportunity_id;

  IF org_id IS NULL THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.notifications (user_id, actor_id, type, application_id, opportunity_id)
    VALUES (org_id, NEW.user_id, 'application_received', NEW.id, NEW.opportunity_id);
    RETURN NEW;
  END IF;

  IF OLD.status IS NOT DISTINCT FROM NEW.status THEN
    RETURN NEW;
  END IF;

  IF NEW.status IN ('approved', 'denied') THEN
    INSERT INTO public.notifications (user_id, actor_id, type, application_id, opportunity_id)
    VALUES (NEW.user_id, org_id, 'application_' || NEW.status, NEW.id, NEW.opportunity_id);
  ELSIF NEW.status = 'canceled' THEN
    INSERT INTO public.notifications (user_id, actor_id, type, application_id, opportunity_id)
    VALUES (org_id, NEW.user_id, 'application_canceled', NEW.id, NEW.opportunity_id);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_application_notification ON public.applications;
CREATE TRIGGER trg_application_notification
AFTER INSERT OR UPDATE OF status ON public.applications
FOR EACH ROW
EXECUTE PROCEDURE public.handle_application_notification();
