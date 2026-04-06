import { useState } from 'react';
import { Droplets, Sparkles } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { WaterIntakeTracker } from './WaterIntakeTracker';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useEffect } from 'react';
import { startOfDay, endOfDay } from 'date-fns';
import { useFitnessLogs } from '@/hooks/useFitnessLogs';

const DAILY_GOAL = 8;

export const WaterIntakeCompact = () => {
  const [todayGlasses, setTodayGlasses] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const { logActivity, getTodayValue } = useFitnessLogs();

  useEffect(() => {
    loadTodayData();
  }, [user]);

  const loadTodayData = async () => {
    if (!user) return;

    try {
      const today = new Date();
      const todayStart = startOfDay(today);
      const todayEnd = endOfDay(today);

      const { data, error } = await supabase
        .from('water_intake_logs')
        .select('glasses')
        .eq('user_id', user.id)
        .gte('logged_at', todayStart.toISOString())
        .lte('logged_at', todayEnd.toISOString());

      if (error) throw error;

      const total = (data || []).reduce((sum, log) => sum + log.glasses, 0);
      setTodayGlasses(total);

      // Sync to fitness_daily_logs for dashboard tracking
      const currentDbVal = getTodayValue('water');
      if (total > currentDbVal) {
        // Use a direct upsert instead of delta to avoid double-counting
        await supabase
          .from('fitness_daily_logs')
          .upsert(
            {
              user_id: user.id,
              tracker_type: 'water',
              log_date: (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; })(),
              value: total,
              unit: 'glasses',
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,tracker_type,log_date' }
          );
      }
    } catch (error) {
      console.error('Error loading water data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const progressPercentage = Math.min((todayGlasses / DAILY_GOAL) * 100, 100);
  const goalReached = todayGlasses >= DAILY_GOAL;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="p-6 rounded-2xl bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 dark:from-sky-950/40 dark:via-blue-950/30 dark:to-cyan-950/40 border border-sky-200/50 dark:border-sky-800/30 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group">
          <div className="flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-shadow">
                <Droplets className="w-7 h-7 text-white" />
              </div>
              {goalReached && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full flex items-center justify-center animate-pulse">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground mb-1">Water Intake</h3>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-sky-200/50 dark:bg-sky-800/30 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-500" style={{ width: `${progressPercentage}%` }} />
                </div>
                <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                  {isLoading ? '...' : `${todayGlasses}/${DAILY_GOAL}`}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {goalReached ? '🎉 Goal reached!' : `${DAILY_GOAL - todayGlasses} glasses to go`}
              </p>
            </div>
            <div className="flex-shrink-0 text-muted-foreground group-hover:text-foreground transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 border-0 bg-transparent">
        <WaterIntakeTracker onUpdate={loadTodayData} />
      </DialogContent>
    </Dialog>
  );
};
