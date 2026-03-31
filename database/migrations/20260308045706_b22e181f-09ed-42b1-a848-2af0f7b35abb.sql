
CREATE OR REPLACE FUNCTION public.create_welcome_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO user_notifications (
    user_id,
    notification_type,
    title,
    message
  ) VALUES (
    NEW.id,
    'welcome',
    'Welcome to CureVia.Ai! 🎉',
    'Hi ' || COALESCE(NEW.name, 'there') || '! Your account has been created successfully. Explore your personalized health dashboard, track fitness, and get AI-powered health insights.'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_profile_created_welcome
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.create_welcome_notification();
