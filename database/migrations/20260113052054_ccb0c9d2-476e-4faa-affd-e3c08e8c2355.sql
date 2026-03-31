-- Fix appointments policies - require authenticated role
DROP POLICY IF EXISTS "Users can delete their own appointments" ON public.appointments;
DROP POLICY IF EXISTS "Users can update their own appointments" ON public.appointments;
DROP POLICY IF EXISTS "Users can view their own appointments" ON public.appointments;
DROP POLICY IF EXISTS "Users can insert their own appointments" ON public.appointments;

CREATE POLICY "Authenticated users can view their own appointments"
ON public.appointments FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert their own appointments"
ON public.appointments FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update their own appointments"
ON public.appointments FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can delete their own appointments"
ON public.appointments FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Fix health_profiles policies - require authenticated role
DROP POLICY IF EXISTS "Users can delete their own health profiles" ON public.health_profiles;
DROP POLICY IF EXISTS "Users can update their own health profiles" ON public.health_profiles;
DROP POLICY IF EXISTS "Users can view their own health profiles" ON public.health_profiles;
DROP POLICY IF EXISTS "Users can create their own health profiles" ON public.health_profiles;

CREATE POLICY "Authenticated users can view their own health profiles"
ON public.health_profiles FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create their own health profiles"
ON public.health_profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update their own health profiles"
ON public.health_profiles FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can delete their own health profiles"
ON public.health_profiles FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Fix medications policies - require authenticated role
DROP POLICY IF EXISTS "Users can delete their own medications" ON public.medications;
DROP POLICY IF EXISTS "Users can update their own medications" ON public.medications;
DROP POLICY IF EXISTS "Users can view their own medications" ON public.medications;
DROP POLICY IF EXISTS "Users can insert their own medications" ON public.medications;

CREATE POLICY "Authenticated users can view their own medications"
ON public.medications FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert their own medications"
ON public.medications FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update their own medications"
ON public.medications FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can delete their own medications"
ON public.medications FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Fix notification_preferences policies - require authenticated role
DROP POLICY IF EXISTS "Users can delete their own notification preferences" ON public.notification_preferences;
DROP POLICY IF EXISTS "Users can update their own notification preferences" ON public.notification_preferences;
DROP POLICY IF EXISTS "Users can view their own notification preferences" ON public.notification_preferences;
DROP POLICY IF EXISTS "Users can create their own notification preferences" ON public.notification_preferences;

CREATE POLICY "Authenticated users can view their own notification preferences"
ON public.notification_preferences FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create their own notification preferences"
ON public.notification_preferences FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update their own notification preferences"
ON public.notification_preferences FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can delete their own notification preferences"
ON public.notification_preferences FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Fix profiles policies - require authenticated role
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

CREATE POLICY "Authenticated users can view their own profile"
ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Authenticated users can insert their own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Authenticated users can update their own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = id);

-- Fix symptom_messages policies - require authenticated role
DROP POLICY IF EXISTS "Authenticated users can view their session messages" ON public.symptom_messages;
DROP POLICY IF EXISTS "Authenticated users can create messages in their sessions" ON public.symptom_messages;

CREATE POLICY "Authenticated users can view their session messages"
ON public.symptom_messages FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM symptom_sessions
  WHERE symptom_sessions.id = symptom_messages.session_id
  AND symptom_sessions.user_id = auth.uid()
));

CREATE POLICY "Authenticated users can create messages in their sessions"
ON public.symptom_messages FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM symptom_sessions
  WHERE symptom_sessions.id = symptom_messages.session_id
  AND symptom_sessions.user_id = auth.uid()
));

-- Fix symptom_sessions policies - require authenticated role
DROP POLICY IF EXISTS "Authenticated users can view their own sessions" ON public.symptom_sessions;
DROP POLICY IF EXISTS "Authenticated users can create their own sessions" ON public.symptom_sessions;
DROP POLICY IF EXISTS "Authenticated users can update their own sessions" ON public.symptom_sessions;
DROP POLICY IF EXISTS "Authenticated users can delete their own sessions" ON public.symptom_sessions;

CREATE POLICY "Authenticated users can view their own sessions"
ON public.symptom_sessions FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create their own sessions"
ON public.symptom_sessions FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update their own sessions"
ON public.symptom_sessions FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can delete their own sessions"
ON public.symptom_sessions FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Fix hospital_reviews policies - user-specific ones require authenticated role
DROP POLICY IF EXISTS "Users can delete their own reviews" ON public.hospital_reviews;
DROP POLICY IF EXISTS "Users can update their own reviews" ON public.hospital_reviews;
DROP POLICY IF EXISTS "Authenticated users can create reviews" ON public.hospital_reviews;

CREATE POLICY "Authenticated users can create reviews"
ON public.hospital_reviews FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id AND review_source = 'user');

CREATE POLICY "Authenticated users can update their own reviews"
ON public.hospital_reviews FOR UPDATE TO authenticated
USING (auth.uid() = user_id AND review_source = 'user');

CREATE POLICY "Authenticated users can delete their own reviews"
ON public.hospital_reviews FOR DELETE TO authenticated
USING (auth.uid() = user_id AND review_source = 'user');

-- Fix remaining functions with search_path issues
CREATE OR REPLACE FUNCTION public.create_medication_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  INSERT INTO user_notifications (
    user_id,
    notification_type,
    title,
    message
  ) VALUES (
    NEW.user_id,
    'medication',
    'New Medication Added',
    'You added ' || NEW.drug_name || ' (' || NEW.dosage || ') to your medication list. Remember to take it ' || NEW.frequency || '.'
  );
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_symptom_session_timestamp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  UPDATE public.symptom_sessions
  SET updated_at = now()
  WHERE id = NEW.session_id;
  RETURN NEW;
END;
$function$;