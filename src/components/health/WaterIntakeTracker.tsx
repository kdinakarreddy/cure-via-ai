import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Droplets, Plus, Minus, TrendingUp, Target, Sparkles } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, startOfDay, endOfDay, isToday } from 'date-fns';
import { HydrationSuggestions } from './HydrationSuggestions';

const DAILY_GOAL = 8;

interface DailyData {
  date: string;
  glasses: number;
  isToday: boolean;
}

interface WaterIntakeTrackerProps {
  onUpdate?: () => void;
}

export const WaterIntakeTracker = ({ onUpdate }: WaterIntakeTrackerProps) => {
  const [todayGlasses, setTodayGlasses] = useState(0);
  const [weeklyData, setWeeklyData] = useState<DailyData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    loadWaterData();
  }, [user]);

  const loadWaterData = async () => {
    if (!user) return;

    try {
      const today = new Date();
      const weekStart = startOfWeek(today, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(today, { weekStartsOn: 1 });

      const { data, error } = await supabase
        .from('water_intake_logs')
        .select('glasses, logged_at')
        .eq('user_id', user.id)
        .gte('logged_at', weekStart.toISOString())
        .lte('logged_at', weekEnd.toISOString())
        .order('logged_at', { ascending: true });

      if (error) throw error;

      const todayStart = startOfDay(today);
      const todayEnd = endOfDay(today);
      const todayTotal = (data || [])
        .filter(log => {
          const logDate = new Date(log.logged_at);
          return logDate >= todayStart && logDate <= todayEnd;
        })
        .reduce((sum, log) => sum + log.glasses, 0);

      setTodayGlasses(todayTotal);

      const daysOfWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });
      const weeklyAggregated = daysOfWeek.map(day => {
        const dayStart = startOfDay(day);
        const dayEnd = endOfDay(day);
        const dayTotal = (data || [])
          .filter(log => {
            const logDate = new Date(log.logged_at);
            return logDate >= dayStart && logDate <= dayEnd;
          })
          .reduce((sum, log) => sum + log.glasses, 0);

        return {
          date: format(day, 'EEE'),
          glasses: dayTotal,
          isToday: isToday(day)
        };
      });

      setWeeklyData(weeklyAggregated);
    } catch (error) {
      console.error('Error loading water data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addGlass = async () => {
    if (!user || isAdding) return;

    setIsAdding(true);
    try {
      const { error } = await supabase
        .from('water_intake_logs')
        .insert({
          user_id: user.id,
          glasses: 1,
          logged_at: new Date().toISOString()
        });

      if (error) throw error;

      setTodayGlasses(prev => prev + 1);
      
      setWeeklyData(prev => prev.map(day => {
        if (day.isToday) {
          return { ...day, glasses: day.glasses + 1 };
        }
        return day;
      }));

      toast({
        title: '💧 Water logged!',
        description: `You've had ${todayGlasses + 1} of ${DAILY_GOAL} glasses today.`
      });
      
      onUpdate?.();
    } catch (error) {
      console.error('Error adding water:', error);
      toast({
        title: 'Error',
        description: 'Failed to log water intake.',
        variant: 'destructive'
      });
    } finally {
      setIsAdding(false);
    }
  };

  const removeGlass = async () => {
    if (!user || todayGlasses <= 0 || isAdding) return;

    setIsAdding(true);
    try {
      const today = new Date();
      const todayStart = startOfDay(today);
      
      const { data: logs, error: fetchError } = await supabase
        .from('water_intake_logs')
        .select('id')
        .eq('user_id', user.id)
        .gte('logged_at', todayStart.toISOString())
        .order('logged_at', { ascending: false })
        .limit(1);

      if (fetchError) throw fetchError;

      if (logs && logs.length > 0) {
        const { error: deleteError } = await supabase
          .from('water_intake_logs')
          .delete()
          .eq('id', logs[0].id);

        if (deleteError) throw deleteError;

        setTodayGlasses(prev => Math.max(0, prev - 1));
        
        setWeeklyData(prev => prev.map(day => {
          if (day.isToday) {
            return { ...day, glasses: Math.max(0, day.glasses - 1) };
          }
          return day;
        }));

        toast({
          title: 'Water entry removed',
          description: `Updated to ${Math.max(0, todayGlasses - 1)} glasses today.`
        });
        
        onUpdate?.();
      }
    } catch (error) {
      console.error('Error removing water:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove water entry.',
        variant: 'destructive'
      });
    } finally {
      setIsAdding(false);
    }
  };

  const progressPercentage = Math.min((todayGlasses / DAILY_GOAL) * 100, 100);
  const weeklyTotal = weeklyData.reduce((sum, day) => sum + day.glasses, 0);
  const weeklyAverage = weeklyData.length > 0 ? Math.round(weeklyTotal / weeklyData.filter(d => d.glasses > 0).length) || 0 : 0;
  const goalReached = todayGlasses >= DAILY_GOAL;

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-pulse flex flex-col items-center gap-4">
              <Droplets className="w-12 h-12 text-muted-foreground/50" />
              <div className="h-4 w-32 bg-muted rounded" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-0 shadow-xl bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 dark:from-sky-950/40 dark:via-blue-950/30 dark:to-cyan-950/40">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Droplets className="w-6 h-6 text-white" />
              </div>
              {goalReached && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full flex items-center justify-center animate-pulse">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div>
              <CardTitle className="text-lg font-bold text-foreground">Water Intake</CardTitle>
              <CardDescription className="text-muted-foreground">Stay hydrated for better health</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/50">
            <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">{DAILY_GOAL} glasses</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-4">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Water Glass Visualization */}
          <div className="flex flex-col items-center">
            <div className="relative w-40 h-56 mb-4">
              {/* Glass Container */}
              <div className="absolute inset-0 rounded-b-3xl rounded-t-lg border-4 border-sky-300/50 dark:border-sky-600/50 bg-white/30 dark:bg-white/5 backdrop-blur-sm overflow-hidden">
                {/* Water Fill with Wave Animation */}
                <div 
                  className="absolute bottom-0 left-0 right-0 transition-all duration-700 ease-out"
                  style={{ height: `${progressPercentage}%` }}
                >
                  {/* Animated Waves */}
                  <div className="absolute inset-0 overflow-hidden">
                    <svg 
                      className="absolute w-[200%] h-8 -top-3 animate-wave" 
                      viewBox="0 0 200 20" 
                      preserveAspectRatio="none"
                    >
                      <path 
                        d="M0,10 C30,15 50,5 100,10 C150,15 170,5 200,10 L200,20 L0,20 Z" 
                        className="fill-sky-400/80 dark:fill-sky-500/80"
                      />
                    </svg>
                    <svg 
                      className="absolute w-[200%] h-6 -top-1 animate-wave-slow" 
                      viewBox="0 0 200 20" 
                      preserveAspectRatio="none"
                    >
                      <path 
                        d="M0,10 C40,5 60,15 100,10 C140,5 160,15 200,10 L200,20 L0,20 Z" 
                        className="fill-sky-300/60 dark:fill-sky-400/60"
                      />
                    </svg>
                  </div>
                  {/* Water Body */}
                  <div className="absolute inset-0 top-4 bg-gradient-to-b from-sky-400/90 via-blue-400/90 to-blue-500/90 dark:from-sky-500/80 dark:via-blue-500/80 dark:to-blue-600/80" />
                  
                  {/* Bubbles */}
                  {progressPercentage > 10 && (
                    <div className="absolute inset-0 top-4 overflow-hidden">
                      <div className="absolute w-2 h-2 bg-white/40 rounded-full animate-bubble-1" style={{ left: '20%', bottom: '10%' }} />
                      <div className="absolute w-1.5 h-1.5 bg-white/30 rounded-full animate-bubble-2" style={{ left: '60%', bottom: '20%' }} />
                      <div className="absolute w-2.5 h-2.5 bg-white/35 rounded-full animate-bubble-3" style={{ left: '40%', bottom: '5%' }} />
                      <div className="absolute w-1 h-1 bg-white/50 rounded-full animate-bubble-1" style={{ left: '75%', bottom: '15%' }} />
                    </div>
                  )}
                </div>
                
                {/* Glass Shine */}
                <div className="absolute top-0 left-2 w-4 h-full bg-gradient-to-b from-white/40 via-white/20 to-transparent rounded-full" />
              </div>
              
              {/* Percentage Badge */}
              <div className="absolute -right-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-gradient-to-r from-sky-500 to-blue-500 rounded-lg shadow-lg">
                <span className="text-sm font-bold text-white">{Math.round(progressPercentage)}%</span>
              </div>
            </div>
            
            {/* Counter & Controls */}
            <div className="text-center mb-4">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-5xl font-bold bg-gradient-to-r from-sky-500 to-blue-600 bg-clip-text text-transparent">
                  {todayGlasses}
                </span>
                <span className="text-2xl text-muted-foreground">/ {DAILY_GOAL}</span>
              </div>
              <p className="text-sm text-muted-foreground">glasses today</p>
              {goalReached && (
                <div className="mt-2 flex items-center justify-center gap-1.5 text-amber-600 dark:text-amber-400">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-medium">Goal reached! 🎉</span>
                </div>
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={removeGlass}
                disabled={todayGlasses <= 0 || isAdding}
                className="h-12 w-12 rounded-full border-2 border-sky-200 dark:border-sky-800 hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-all"
              >
                <Minus className="w-5 h-5" />
              </Button>
              <Button
                onClick={addGlass}
                disabled={isAdding}
                className="h-14 w-14 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 hover:from-sky-500 hover:to-blue-600 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all hover:scale-105"
              >
                <Plus className="w-6 h-6 text-white" />
              </Button>
              <div className="w-12" /> {/* Spacer for balance */}
            </div>
          </div>
          
          {/* Weekly Stats */}
          <div className="space-y-4">
            {/* Weekly Chart */}
            <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                <h4 className="font-semibold text-foreground">This Week</h4>
              </div>
              
              <div className="flex items-end justify-between gap-2 h-32">
                {weeklyData.map((day, index) => {
                  const fillPercent = Math.min((day.glasses / DAILY_GOAL) * 100, 100);
                  const isGoalMet = day.glasses >= DAILY_GOAL;
                  
                  return (
                    <div key={index} className="flex flex-col items-center flex-1">
                      <div 
                        className={`relative w-full max-w-8 h-24 rounded-t-lg overflow-hidden ${
                          day.isToday 
                            ? 'bg-sky-200/50 dark:bg-sky-800/30 ring-2 ring-sky-400' 
                            : 'bg-gray-200/50 dark:bg-gray-700/30'
                        }`}
                      >
                        {/* Water Drop Shape */}
                        <div
                          className="absolute bottom-0 left-0 right-0 transition-all duration-500 rounded-t-lg"
                          style={{ 
                            height: `${fillPercent}%`,
                            background: isGoalMet 
                              ? 'linear-gradient(to top, #059669, #10b981)' 
                              : 'linear-gradient(to top, #0ea5e9, #38bdf8)'
                          }}
                        />
                        {/* Water drops icon */}
                        {day.glasses > 0 && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Droplets className={`w-4 h-4 ${fillPercent > 50 ? 'text-white/80' : 'text-sky-400'}`} />
                          </div>
                        )}
                      </div>
                      <span className={`text-xs mt-2 font-medium ${
                        day.isToday ? 'text-sky-600 dark:text-sky-400' : 'text-muted-foreground'
                      }`}>
                        {day.date}
                      </span>
                      <span className="text-xs text-muted-foreground">{day.glasses}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-900/30 dark:to-blue-900/30">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center">
                    <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-foreground">{weeklyTotal}</p>
                <p className="text-xs text-muted-foreground">glasses this week</p>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-foreground">{weeklyAverage}</p>
                <p className="text-xs text-muted-foreground">daily average</p>
              </div>
            </div>
            
            {/* Motivation Message */}
            <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-200/50 dark:border-blue-800/50">
              <p className="text-sm text-center text-blue-700 dark:text-blue-300">
                {todayGlasses === 0 
                  ? "💧 Start your day with a glass of water!"
                  : todayGlasses < DAILY_GOAL / 2
                  ? `💪 Great start! ${DAILY_GOAL - todayGlasses} more glasses to reach your goal.`
                  : todayGlasses < DAILY_GOAL
                  ? `🌟 Almost there! Just ${DAILY_GOAL - todayGlasses} more to go!`
                  : "🎉 Amazing! You've reached your daily goal!"}
              </p>
            </div>
          </div>
        </div>
        
        {/* Hydration Suggestions */}
        <HydrationSuggestions />
      </CardContent>
    </Card>
  );
};
