import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export type TrackerType = 'workout' | 'steps' | 'sunlight' | 'meditation' | 'water';

export interface TrackerInfo {
  type: TrackerType;
  label: string;
  icon: string;
  unit: string;
  dailyGoal: number;
}

export const TRACKER_OPTIONS: TrackerInfo[] = [
  { type: 'workout', label: 'Workout', icon: 'Dumbbell', unit: 'exercises', dailyGoal: 3 },
  { type: 'steps', label: 'Step Counter', icon: 'Footprints', unit: 'steps', dailyGoal: 10000 },
  { type: 'sunlight', label: 'Sunlight', icon: 'Sun', unit: 'sessions', dailyGoal: 3 },
  { type: 'meditation', label: 'Meditation', icon: 'Brain', unit: 'sessions', dailyGoal: 3 },
  { type: 'water', label: 'Water Intake', icon: 'Droplets', unit: 'glasses', dailyGoal: 8 },
];

export const useFitnessPreferences = () => {
  const [enabledTrackers, setEnabledTrackers] = useState<TrackerType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const loadPreferences = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('fitness_preferences')
        .select('tracker_type, enabled')
        .eq('user_id', user.id);

      if (error) throw error;

      if (data && data.length > 0) {
        setEnabledTrackers(
          data.filter(d => d.enabled).map(d => d.tracker_type as TrackerType)
        );
      } else {
        // Default: all enabled
        setEnabledTrackers(TRACKER_OPTIONS.map(t => t.type));
      }
    } catch {
      setEnabledTrackers(TRACKER_OPTIONS.map(t => t.type));
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  const toggleTracker = async (type: TrackerType) => {
    if (!user) return;
    const isEnabled = enabledTrackers.includes(type);
    const newEnabled = isEnabled
      ? enabledTrackers.filter(t => t !== type)
      : [...enabledTrackers, type];

    setEnabledTrackers(newEnabled);

    try {
      const { error } = await supabase
        .from('fitness_preferences')
        .upsert(
          { user_id: user.id, tracker_type: type, enabled: !isEnabled, updated_at: new Date().toISOString() },
          { onConflict: 'user_id,tracker_type' }
        );
      if (error) throw error;
    } catch {
      setEnabledTrackers(enabledTrackers); // revert
      toast({ title: 'Error', description: 'Failed to update preference', variant: 'destructive' });
    }
  };

  return { enabledTrackers, isLoading, toggleTracker };
};
