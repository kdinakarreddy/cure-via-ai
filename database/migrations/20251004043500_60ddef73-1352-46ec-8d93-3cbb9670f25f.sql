-- Fix security vulnerability: Remove anonymous access to medical symptom data
-- Step 1: Clean up existing anonymous sessions

-- Delete all anonymous session messages first (due to foreign key)
DELETE FROM public.symptom_messages 
WHERE session_id IN (
  SELECT id FROM public.symptom_sessions WHERE user_id IS NULL
);

-- Delete all anonymous sessions
DELETE FROM public.symptom_sessions WHERE user_id IS NULL;

-- Step 2: Drop existing permissive policies that allowed anonymous access
DROP POLICY IF EXISTS "Users can view their own sessions" ON public.symptom_sessions;
DROP POLICY IF EXISTS "Users can create their own sessions" ON public.symptom_sessions;
DROP POLICY IF EXISTS "Users can update their own sessions" ON public.symptom_sessions;
DROP POLICY IF EXISTS "Users can view messages from their sessions" ON public.symptom_messages;
DROP POLICY IF EXISTS "Users can create messages in their sessions" ON public.symptom_messages;

-- Step 3: Make user_id NOT NULL to enforce authentication requirement
ALTER TABLE public.symptom_sessions 
ALTER COLUMN user_id SET NOT NULL;

-- Step 4: Create secure policies that require authentication
CREATE POLICY "Authenticated users can view their own sessions"
ON public.symptom_sessions
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create their own sessions"
ON public.symptom_sessions
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update their own sessions"
ON public.symptom_sessions
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Step 5: Create secure policies for messages
CREATE POLICY "Authenticated users can view their session messages"
ON public.symptom_messages
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.symptom_sessions
    WHERE symptom_sessions.id = symptom_messages.session_id
    AND symptom_sessions.user_id = auth.uid()
  )
);

CREATE POLICY "Authenticated users can create messages in their sessions"
ON public.symptom_messages
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.symptom_sessions
    WHERE symptom_sessions.id = symptom_messages.session_id
    AND symptom_sessions.user_id = auth.uid()
  )
);