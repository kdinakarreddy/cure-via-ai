import { useState } from 'react';
import { Dumbbell, Footprints, Sun, Brain, Droplets, TrendingUp, ChevronDown, Flame } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useFitnessLogs } from '@/hooks/useFitnessLogs';
import { useFitnessPreferences, TRACKER_OPTIONS, TrackerType } from '@/hooks/useFitnessPreferences';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ElementType> = {
  Dumbbell, Footprints, Sun, Brain, Droplets,
};

const colorMap: Record<TrackerType, string> = {
  workout: 'from-rose-400 to-red-500',
  steps: 'from-teal-400 to-emerald-500',
  sunlight: 'from-amber-400 to-orange-500',
  meditation: 'from-indigo-500 to-purple-600',
  water: 'from-sky-400 to-blue-500',
};

const bgColorMap: Record<TrackerType, string> = {
  workout: 'bg-rose-50 dark:bg-rose-950/30 border-rose-200/50 dark:border-rose-800/30',
  steps: 'bg-teal-50 dark:bg-teal-950/30 border-teal-200/50 dark:border-teal-800/30',
  sunlight: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200/50 dark:border-amber-800/30',
  meditation: 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-200/50 dark:border-indigo-800/30',
  water: 'bg-sky-50 dark:bg-sky-950/30 border-sky-200/50 dark:border-sky-800/30',
};

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const FitnessWeeklySummary = () => {
  const [expanded, setExpanded] = useState(false);
  const { enabledTrackers, isLoading: prefsLoading } = useFitnessPreferences();
  const { weeklyLogs, getTodayValue, getActiveDays, isLoading: logsLoading } = useFitnessLogs();

  if (prefsLoading || logsLoading) return null;
  if (enabledTrackers.length === 0) return null;

  const trackers = TRACKER_OPTIONS.filter(t => enabledTrackers.includes(t.type));
  const totalActiveDays = Math.max(...trackers.map(t => getActiveDays(t.type)), 0);

  const getStreak = (trackerType: TrackerType): number => {
    const today = new Date();
    let streak = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const hasLog = weeklyLogs.some(l => l.tracker_type === trackerType && l.log_date === dateStr && Number(l.value) > 0);
      if (hasLog) streak++;
      else break;
    }
    return streak;
  };

  const getDayActivity = (trackerType: TrackerType): boolean[] => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now);
    monday.setDate(diff);
    monday.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(d.getDate() + i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      return weeklyLogs.some(l => l.tracker_type === trackerType && l.log_date === dateStr && Number(l.value) > 0);
    });
  };

  const maxStreak = Math.max(...trackers.map(t => getStreak(t.type)), 0);

  return (
    <Card
      className={cn(
        "card-shadow cursor-pointer transition-all duration-300 overflow-hidden relative",
        expanded && "ring-1 ring-orange-400/30"
      )}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Animated fire background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-20 blur-2xl"
          style={{ background: 'radial-gradient(circle, hsl(25, 95%, 53%), hsl(0, 84%, 60%), transparent)' }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.25, 0.15],
          }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        {maxStreak > 0 && (
          <motion.div
            className="absolute -bottom-4 -left-4 w-24 h-24 rounded-full opacity-10 blur-xl"
            style={{ background: 'radial-gradient(circle, hsl(39, 100%, 50%), transparent)' }}
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.08, 0.18, 0.08],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          />
        )}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between p-4 relative z-10">
        <div className="flex items-center gap-3">
          {/* Animated fire icon */}
          <div className="relative">
            <motion.div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, hsl(25, 95%, 53%), hsl(0, 72%, 51%))' }}
              animate={{
                boxShadow: [
                  '0 0 8px 2px hsla(25, 95%, 53%, 0.3)',
                  '0 0 16px 4px hsla(25, 95%, 53%, 0.5)',
                  '0 0 8px 2px hsla(25, 95%, 53%, 0.3)',
                ],
              }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <motion.div
                animate={{ y: [0, -2, 0], rotate: [0, -5, 5, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Flame className="w-5 h-5 text-white" />
              </motion.div>
            </motion.div>
            {/* Spark particles */}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 rounded-full"
                style={{ background: 'hsl(39, 100%, 50%)' }}
                initial={{ opacity: 0, x: 20, y: 20 }}
                animate={{
                  opacity: [0, 1, 0],
                  x: [20, 12 + i * 6, 8 + i * 4],
                  y: [20, -4 - i * 8, -16 - i * 6],
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                  delay: i * 0.4,
                  ease: 'easeOut',
                }}
              />
            ))}
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight">Fitness Progress This Week</p>
            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-foreground">
                {totalActiveDays}/7 active days
              </p>
              {maxStreak > 0 && (
                <motion.span
                  className="inline-flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.5 rounded-full"
                  style={{
                    background: 'linear-gradient(135deg, hsla(25, 95%, 53%, 0.15), hsla(0, 84%, 60%, 0.15))',
                    color: 'hsl(25, 95%, 45%)',
                  }}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Flame className="w-3 h-3" />
                  {maxStreak} day streak
                </motion.span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Mini streak dots */}
          <div className="hidden sm:flex items-center gap-1">
            {trackers.map(t => {
              const Icon = iconMap[t.icon];
              const todayDone = getTodayValue(t.type) > 0;
              const streak = getStreak(t.type);
              return (
                <motion.div
                  key={t.type}
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center relative",
                    todayDone ? `bg-gradient-to-br ${colorMap[t.type]}` : "bg-muted"
                  )}
                  whileHover={{ scale: 1.15 }}
                  animate={todayDone ? {
                    boxShadow: [
                      '0 0 0px 0px hsla(25, 95%, 53%, 0)',
                      '0 0 6px 2px hsla(25, 95%, 53%, 0.3)',
                      '0 0 0px 0px hsla(25, 95%, 53%, 0)',
                    ],
                  } : {}}
                  transition={{ duration: 2, repeat: Infinity, delay: Math.random() }}
                >
                  <Icon className={cn("w-3.5 h-3.5", todayDone ? "text-white" : "text-muted-foreground")} />
                  {streak > 1 && (
                    <motion.div
                      className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, hsl(25, 95%, 53%), hsl(0, 84%, 60%))' }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      <Flame className="w-2 h-2 text-white" />
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </motion.div>
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <CardContent className="pt-0 pb-4">
              <div className="space-y-3">
                {trackers.map((tracker, i) => {
                  const Icon = iconMap[tracker.icon];
                  const todayVal = getTodayValue(tracker.type);
                  const todayProgress = Math.min((todayVal / tracker.dailyGoal) * 100, 100);
                  const streak = getStreak(tracker.type);
                  const dayActivity = getDayActivity(tracker.type);

                  return (
                    <motion.div
                      key={tracker.type}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07, type: 'spring', stiffness: 300, damping: 24 }}
                      className={`p-3 rounded-xl border ${bgColorMap[tracker.type]} relative overflow-hidden`}
                    >
                      {/* Streak fire glow on active trackers */}
                      {streak > 0 && (
                        <motion.div
                          className="absolute top-0 right-0 w-16 h-16 opacity-10 blur-lg"
                          style={{ background: 'radial-gradient(circle, hsl(25, 95%, 53%), transparent)' }}
                          animate={{ scale: [1, 1.3, 1], opacity: [0.08, 0.15, 0.08] }}
                          transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                        />
                      )}

                      <div className="flex items-center justify-between mb-2 relative z-10">
                        <div className="flex items-center gap-2">
                          <motion.div
                            className={`w-7 h-7 rounded-lg bg-gradient-to-br ${colorMap[tracker.type]} flex items-center justify-center`}
                            animate={streak > 0 ? { rotate: [0, -3, 3, 0] } : {}}
                            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                          >
                            <Icon className="w-3.5 h-3.5 text-white" />
                          </motion.div>
                          <div>
                            <p className="text-sm font-medium">{tracker.label}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {todayVal}/{tracker.dailyGoal} {tracker.unit}
                            </p>
                          </div>
                        </div>
                        {streak > 0 && (
                          <motion.span
                            className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full"
                            style={{
                              background: 'linear-gradient(135deg, hsla(25, 95%, 53%, 0.15), hsla(0, 84%, 60%, 0.15))',
                              color: 'hsl(25, 95%, 45%)',
                            }}
                            animate={{
                              scale: [1, 1.08, 1],
                              boxShadow: [
                                '0 0 0px hsla(25, 95%, 53%, 0)',
                                '0 0 8px hsla(25, 95%, 53%, 0.3)',
                                '0 0 0px hsla(25, 95%, 53%, 0)',
                              ],
                            }}
                            transition={{ duration: 1.8, repeat: Infinity }}
                          >
                            <motion.div
                              animate={{ y: [0, -1, 0], rotate: [0, -8, 8, 0] }}
                              transition={{ duration: 0.8, repeat: Infinity }}
                            >
                              <Flame className="w-3 h-3" />
                            </motion.div>
                            {streak}d
                          </motion.span>
                        )}
                      </div>
                      <Progress value={todayProgress} className="h-1.5 mb-2" />
                      {/* Day dots with fire style */}
                      <div className="flex items-center justify-between">
                        {DAY_LABELS.map((label, idx) => (
                          <div key={idx} className="flex flex-col items-center gap-0.5">
                            <motion.div
                              className={cn(
                                "w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold transition-colors relative",
                                dayActivity[idx]
                                  ? `bg-gradient-to-br ${colorMap[tracker.type]} text-white shadow-sm`
                                  : "bg-muted/60 text-muted-foreground"
                              )}
                              initial={false}
                              animate={dayActivity[idx] ? { scale: [0.9, 1] } : {}}
                              transition={{ type: 'spring', stiffness: 400 }}
                            >
                              {dayActivity[idx] ? (
                                <Flame className="w-2.5 h-2.5" />
                              ) : (
                                label
                              )}
                            </motion.div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};
