-- Function to create notification when medication is added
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create notification on medication insert
DROP TRIGGER IF EXISTS medication_notification_trigger ON medications;
CREATE TRIGGER medication_notification_trigger
  AFTER INSERT ON medications
  FOR EACH ROW
  EXECUTE FUNCTION create_medication_notification();