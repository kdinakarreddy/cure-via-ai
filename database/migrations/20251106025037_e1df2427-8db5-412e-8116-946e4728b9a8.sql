-- Update function to fix search_path security issue
CREATE OR REPLACE FUNCTION create_medication_notification()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;