-- Fix health_profiles CASCADE deletion issue - change to SET NULL
ALTER TABLE public.health_profiles
DROP CONSTRAINT health_profiles_session_id_fkey;

ALTER TABLE public.health_profiles
ALTER COLUMN session_id DROP NOT NULL;

ALTER TABLE public.health_profiles
ADD CONSTRAINT health_profiles_session_id_fkey
FOREIGN KEY (session_id) REFERENCES public.symptom_sessions(id) ON DELETE SET NULL;

-- Add DELETE policy for symptom_sessions
CREATE POLICY "Authenticated users can delete their own sessions"
ON public.symptom_sessions FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Fix user_notifications policies to require authenticated role
-- Drop existing policies that allow anonymous access
DROP POLICY IF EXISTS "Users can delete their own notifications" ON public.user_notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON public.user_notifications;
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.user_notifications;

-- Recreate policies with explicit authenticated role
CREATE POLICY "Authenticated users can view their own notifications"
ON public.user_notifications FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update their own notifications"
ON public.user_notifications FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can delete their own notifications"
ON public.user_notifications FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Fix function search_path for handle_updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$;