-- Create symptom_sessions table to store user symptom checking sessions
CREATE TABLE public.symptom_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create symptom_messages table to store conversation history
CREATE TABLE public.symptom_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.symptom_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.symptom_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptom_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for symptom_sessions
CREATE POLICY "Users can view their own sessions"
  ON public.symptom_sessions
  FOR SELECT
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can create their own sessions"
  ON public.symptom_sessions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update their own sessions"
  ON public.symptom_sessions
  FOR UPDATE
  USING (auth.uid() = user_id OR user_id IS NULL);

-- RLS Policies for symptom_messages
CREATE POLICY "Users can view messages from their sessions"
  ON public.symptom_messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.symptom_sessions
      WHERE symptom_sessions.id = symptom_messages.session_id
      AND (symptom_sessions.user_id = auth.uid() OR symptom_sessions.user_id IS NULL)
    )
  );

CREATE POLICY "Users can create messages in their sessions"
  ON public.symptom_messages
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.symptom_sessions
      WHERE symptom_sessions.id = symptom_messages.session_id
      AND (symptom_sessions.user_id = auth.uid() OR symptom_sessions.user_id IS NULL)
    )
  );

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_symptom_session_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.symptom_sessions
  SET updated_at = now()
  WHERE id = NEW.session_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger to update session timestamp when messages are added
CREATE TRIGGER update_symptom_session_updated_at
  AFTER INSERT ON public.symptom_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_symptom_session_timestamp();

-- Create index for faster queries
CREATE INDEX idx_symptom_messages_session_id ON public.symptom_messages(session_id);
CREATE INDEX idx_symptom_messages_created_at ON public.symptom_messages(created_at);
CREATE INDEX idx_symptom_sessions_user_id ON public.symptom_sessions(user_id);