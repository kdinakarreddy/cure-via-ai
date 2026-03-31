-- Create health_profiles table to store symptom analysis
CREATE TABLE public.health_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID NOT NULL,
  symptoms TEXT NOT NULL,
  analysis TEXT NOT NULL,
  recommendations TEXT,
  severity TEXT CHECK (severity IN ('low', 'medium', 'high')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.health_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for health_profiles
CREATE POLICY "Users can view their own health profiles" 
ON public.health_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own health profiles" 
ON public.health_profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own health profiles" 
ON public.health_profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own health profiles" 
ON public.health_profiles 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_health_profiles_updated_at
BEFORE UPDATE ON public.health_profiles
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Add foreign key reference to symptom_sessions
ALTER TABLE public.health_profiles
ADD CONSTRAINT health_profiles_session_id_fkey
FOREIGN KEY (session_id) REFERENCES public.symptom_sessions(id) ON DELETE CASCADE;