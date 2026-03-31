import { useState, useEffect } from 'react';
import { Dumbbell, Sparkles, TrendingUp, Target } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import WorkoutTrackerFull from './WorkoutTrackerFull';
import { motion } from 'framer-motion';
import { useFitnessLogs } from '@/hooks/useFitnessLogs';

const TOTAL_EXERCISES = 9;

const WorkoutTrackerCompact = () => {
  const [completedCount, setCompletedCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const { getTodayValue, logActivity } = useFitnessLogs();

  // Sync from DB on mount
  useEffect(() => {
    const dbVal = getTodayValue('workout');
    if (dbVal > 0) setCompletedCount(dbVal);
  }, [getTodayValue]);

  const progressPercentage = Math.min((completedCount / TOTAL_EXERCISES) * 100, 100);
  const goalReached = completedCount >= TOTAL_EXERCISES;

  const handleProgressUpdate = (count: number) => {
    const delta = count - completedCount;
    setCompletedCount(count);
    if (delta > 0) {
      logActivity('workout', delta, 'exercises');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="p-6 rounded-2xl bg-gradient-to-br from-rose-50 via-red-50 to-orange-50 dark:from-rose-950/40 dark:via-red-950/30 dark:to-orange-950/40 border border-rose-200/50 dark:border-rose-800/30 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group relative overflow-hidden">
          {/* Animated energy pulse background */}
          <div className="absolute inset-0 overflow-hidden opacity-20 group-hover:opacity-30 transition-opacity">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full bg-rose-400 dark:bg-rose-500"
                style={{ left: `${10 + i * 16}%`, top: `${15 + (i % 3) * 30}%` }}
                animate={{ scale: [1, 1.8, 1], opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
              />
            ))}
          </div>

          <div className="relative flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-rose-400 to-red-500 flex items-center justify-center shadow-lg shadow-red-500/30 group-hover:shadow-red-500/50 transition-shadow">
                <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
                  <Dumbbell className="w-7 h-7 text-white" />
                </motion.div>
              </div>
              {goalReached && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full flex items-center justify-center animate-pulse">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground mb-1">Workout Tracker</h3>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-rose-200/50 dark:bg-rose-800/30 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-red-500 transition-all duration-500" style={{ width: `${progressPercentage}%` }} />
                </div>
                <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">{completedCount}/{TOTAL_EXERCISES}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                {goalReached ? '🎉 All exercises done!' : completedCount > 0 ? (<><TrendingUp className="w-3 h-3" />{TOTAL_EXERCISES - completedCount} exercises remaining</>) : (<><Target className="w-3 h-3" />Tap to start your workout</>)}
              </p>
            </div>
            <div className="flex-shrink-0 text-muted-foreground group-hover:text-foreground transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 border-0 bg-transparent">
        <WorkoutTrackerFull onProgressUpdate={handleProgressUpdate} />
      </DialogContent>
    </Dialog>
  );
};

export default WorkoutTrackerCompact;
