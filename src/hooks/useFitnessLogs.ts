import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { TrackerType } from './useFitnessPreferences';

/** Return today's date as YYYY-MM-DD in the user's local timezone */
const localDateString = (d: Date = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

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
    const day = now.getDay(); // 0=Sun … 6=Sat
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday
    const monday = new Date(now.getFullYear(), now.getMonth(), diff);
    return localDateString(monday);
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
    const today = localDateString();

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
    const today = localDateString();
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
