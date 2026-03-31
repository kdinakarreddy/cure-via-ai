import { useState, useEffect } from 'react';
import { Sun, Sparkles, TrendingUp, Target } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import SunlightTrackerFull from './SunlightTrackerFull';
import { motion } from 'framer-motion';
import { useFitnessLogs } from '@/hooks/useFitnessLogs';

const TOTAL_ACTIVITIES = 9;

const SunlightTrackerCompact = () => {
  const [completedCount, setCompletedCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const { getTodayValue, logActivity } = useFitnessLogs();

  useEffect(() => {
    const dbVal = getTodayValue('sunlight');
    if (dbVal > 0) setCompletedCount(dbVal);
  }, [getTodayValue]);

  const progressPercentage = Math.min((completedCount / TOTAL_ACTIVITIES) * 100, 100);
  const goalReached = completedCount >= TOTAL_ACTIVITIES;

  const handleProgressUpdate = (count: number) => {
    const delta = count - completedCount;
    setCompletedCount(count);
    if (delta > 0) {
      logActivity('sunlight', delta, 'sessions');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-yellow-950/40 border border-amber-200/50 dark:border-amber-800/30 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden opacity-20 group-hover:opacity-30 transition-opacity">
            {[...Array(5)].map((_, i) => (
              <motion.div key={i} className="absolute w-px bg-amber-400 dark:bg-amber-500" style={{ height: '200%', left: `${10 + i * 20}%`, top: '-50%', rotate: `${-10 + i * 5}deg` }} animate={{ opacity: [0.2, 0.6, 0.2] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }} />
            ))}
          </div>
          <div className="relative flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:shadow-amber-500/50 transition-shadow">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}>
                  <Sun className="w-7 h-7 text-white" />
                </motion.div>
              </div>
              {goalReached && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full flex items-center justify-center animate-pulse">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground mb-1">Sunlight Tracker</h3>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-amber-200/50 dark:bg-amber-800/30 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500" style={{ width: `${progressPercentage}%` }} />
                </div>
                <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">{completedCount}/{TOTAL_ACTIVITIES}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                {goalReached ? '☀️ All sun sessions done!' : completedCount > 0 ? (<><TrendingUp className="w-3 h-3" />{TOTAL_ACTIVITIES - completedCount} sessions remaining</>) : (<><Target className="w-3 h-3" />Tap to start your sun sessions</>)}
              </p>
            </div>
            <div className="flex-shrink-0 text-muted-foreground group-hover:text-foreground transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 border-0 bg-transparent">
        <SunlightTrackerFull onProgressUpdate={handleProgressUpdate} />
      </DialogContent>
    </Dialog>
  );
};

export default SunlightTrackerCompact;
