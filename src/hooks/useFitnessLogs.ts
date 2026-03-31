import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { TrackerType } from './useFitnessPreferences';

export interface DailyLog {
  tracker_type: TrackerType;
  log_date: string;
  value: number;
  unit: string;
}

export const useFitnessLogs = () => {
  const [weeklyLogs, setWeeklyLogs] = useState<DailyLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const getWeekStart = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday.toISOString().split('T')[0];
  };

  const loadWeeklyLogs = useCallback(async () => {
    if (!user) return;
    try {
      const weekStart = getWeekStart();
      const { data, error } = await supabase
        .from('fitness_daily_logs')
        .select('tracker_type, log_date, value, unit')
        .eq('user_id', user.id)
        .gte('log_date', weekStart)
        .order('log_date', { ascending: true });

      if (error) throw error;
      setWeeklyLogs((data || []) as DailyLog[]);
    } catch {
      // silently fail
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadWeeklyLogs();
  }, [loadWeeklyLogs]);

  const logActivity = async (trackerType: TrackerType, value: number, unit: string) => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];

    try {
      // Upsert: add to existing value for today
      const existing = weeklyLogs.find(
        l => l.tracker_type === trackerType && l.log_date === today
      );

      const newValue = (existing?.value || 0) + value;

      const { error } = await supabase
        .from('fitness_daily_logs')
        .upsert(
          {
            user_id: user.id,
            tracker_type: trackerType,
            log_date: today,
            value: newValue,
            unit,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,tracker_type,log_date' }
        );

      if (error) throw error;
      await loadWeeklyLogs();
    } catch {
      // silently fail
    }
  };

  const getTodayValue = (trackerType: TrackerType): number => {
    const today = new Date().toISOString().split('T')[0];
    return weeklyLogs.find(
      l => l.tracker_type === trackerType && l.log_date === today
    )?.value || 0;
  };

  const getWeeklyTotal = (trackerType: TrackerType): number => {
    return weeklyLogs
      .filter(l => l.tracker_type === trackerType)
      .reduce((sum, l) => sum + Number(l.value), 0);
  };

  const getActiveDays = (trackerType: TrackerType): number => {
    return weeklyLogs.filter(l => l.tracker_type === trackerType && Number(l.value) > 0).length;
  };

  return { weeklyLogs, isLoading, logActivity, getTodayValue, getWeeklyTotal, getActiveDays, refresh: loadWeeklyLogs };
};
