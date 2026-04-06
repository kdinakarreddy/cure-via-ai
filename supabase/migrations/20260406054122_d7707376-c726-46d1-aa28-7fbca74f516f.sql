CREATE POLICY "Authenticated users can delete messages in their sessions"
  ON public.symptom_messages
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.symptom_sessions
      WHERE symptom_sessions.id = symptom_messages.session_id
      AND symptom_sessions.user_id = auth.uid()
    )
  );