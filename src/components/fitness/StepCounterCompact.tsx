import { useState, useEffect } from 'react';
import { Footprints, Sparkles, TrendingUp, Target } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import StepCounterFull from './StepCounterFull';
import { motion } from 'framer-motion';
import { useFitnessLogs } from '@/hooks/useFitnessLogs';

const DAILY_GOAL = 10000;

const StepCounterCompact = () => {
  const [steps, setSteps] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const { getTodayValue, logActivity } = useFitnessLogs();

  useEffect(() => {
    const dbVal = getTodayValue('steps');
    if (dbVal > 0) setSteps(dbVal);
  }, [getTodayValue]);

  const progressPercentage = Math.min((steps / DAILY_GOAL) * 100, 100);
  const goalReached = steps >= DAILY_GOAL;

  const handleStepsUpdate = (newSteps: number) => {
    const delta = newSteps - steps;
    setSteps(newSteps);
    if (delta > 0) {
      logActivity('steps', delta, 'steps');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="p-6 rounded-2xl bg-gradient-to-br from-teal-50 via-emerald-50 to-green-50 dark:from-teal-950/40 dark:via-emerald-950/30 dark:to-green-950/40 border border-teal-200/50 dark:border-teal-800/30 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden opacity-20 group-hover:opacity-30 transition-opacity">
            {[...Array(5)].map((_, i) => (
              <motion.div key={i} className="absolute w-2 h-2 rounded-full bg-teal-400 dark:bg-teal-500" style={{ left: `${8 + i * 20}%`, bottom: '20%' }} animate={{ y: [0, -20, 0], opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.25 }} />
            ))}
          </div>
          <div className="relative flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/30 group-hover:shadow-teal-500/50 transition-shadow">
                <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}>
                  <Footprints className="w-7 h-7 text-white" />
                </motion.div>
              </div>
              {goalReached && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full flex items-center justify-center animate-pulse">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground mb-1">Step Counter</h3>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-teal-200/50 dark:bg-teal-800/30 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-500 transition-all duration-500" style={{ width: `${progressPercentage}%` }} />
                </div>
                <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">{steps.toLocaleString()}/{(DAILY_GOAL/1000)}k</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                {goalReached ? '🎉 Daily goal reached!' : steps > 0 ? (<><TrendingUp className="w-3 h-3" />{(DAILY_GOAL - steps).toLocaleString()} steps to go</>) : (<><Target className="w-3 h-3" />Tap to log your steps</>)}
              </p>
            </div>
            <div className="flex-shrink-0 text-muted-foreground group-hover:text-foreground transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </div>
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 border-0 bg-transparent">
        <StepCounterFull onStepsUpdate={handleStepsUpdate} />
      </DialogContent>
    </Dialog>
  );
};

export default StepCounterCompact;
