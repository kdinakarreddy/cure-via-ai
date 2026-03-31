
-- Fitness preferences: which trackers a user has enabled
CREATE TABLE public.fitness_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tracker_type TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, tracker_type)
);

ALTER TABLE public.fitness_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own fitness preferences" ON public.fitness_preferences FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own fitness preferences" ON public.fitness_preferences FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own fitness preferences" ON public.fitness_preferences FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own fitness preferences" ON public.fitness_preferences FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Fitness daily logs: daily tracking data
CREATE TABLE public.fitness_daily_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tracker_type TEXT NOT NULL,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  value NUMERIC NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'sessions',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, tracker_type, log_date)
);

ALTER TABLE public.fitness_daily_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own fitness logs" ON public.fitness_daily_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own fitness logs" ON public.fitness_daily_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own fitness logs" ON public.fitness_daily_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own fitness logs" ON public.fitness_daily_logs FOR DELETE TO authenticated USING (auth.uid() = user_id);
