import { useState, useEffect } from 'react';
import { Brain, Sparkles, TrendingUp, Target } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import MeditationTrackerFull from './MeditationTrackerFull';
import { motion } from 'framer-motion';
import { useFitnessLogs } from '@/hooks/useFitnessLogs';

const TOTAL_SESSIONS = 9;

const MeditationTrackerCompact = () => {
  const [completedCount, setCompletedCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const { getTodayValue, logActivity } = useFitnessLogs();

  useEffect(() => {
    const dbVal = getTodayValue('meditation');
    if (dbVal > 0) setCompletedCount(dbVal);
  }, [getTodayValue]);

  const progressPercentage = Math.min((completedCount / TOTAL_SESSIONS) * 100, 100);
  const goalReached = completedCount >= TOTAL_SESSIONS;

  const handleProgressUpdate = (count: number) => {
    const delta = count - completedCount;
    setCompletedCount(count);
    if (delta > 0) {
      logActivity('meditation', delta, 'sessions');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-50 via-purple-50 to-violet-50 dark:from-indigo-950/40 dark:via-purple-950/30 dark:to-violet-950/40 border border-indigo-200/50 dark:border-indigo-800/30 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden opacity-20 group-hover:opacity-30 transition-opacity">
            {[...Array(6)].map((_, i) => (
              <motion.div key={i} className="absolute w-2 h-2 rounded-full bg-indigo-400 dark:bg-indigo-500" style={{ left: `${15 + i * 15}%`, top: `${20 + (i % 3) * 25}%` }} animate={{ y: [0, -10, 0], opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 3, repeat: Infinity, delay: i * 0.4 }} />
            ))}
          </div>
          <div className="relative flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-shadow">
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
                  <Brain className="w-7 h-7 text-white" />
                </motion.div>
              </div>
              {goalReached && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full flex items-center justify-center animate-pulse">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground mb-1">Meditation</h3>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-indigo-200/50 dark:bg-indigo-800/30 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500" style={{ width: `${progressPercentage}%` }} />
                </div>
                <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">{completedCount}/{TOTAL_SESSIONS}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                {goalReached ? '🧘 All sessions complete!' : completedCount > 0 ? (<><TrendingUp className="w-3 h-3" />{TOTAL_SESSIONS - completedCount} sessions remaining</>) : (<><Target className="w-3 h-3" />Tap to start meditating</>)}
              </p>
            </div>
            <div className="flex-shrink-0 text-muted-foreground group-hover:text-foreground transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 border-0 bg-transparent">
        <MeditationTrackerFull onProgressUpdate={handleProgressUpdate} />
      </DialogContent>
    </Dialog>
  );
};

export default MeditationTrackerCompact;
