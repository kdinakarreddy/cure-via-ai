import { useState, useEffect } from 'react';
import { Activity, TrendingUp, AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { HealthAnalytics } from './HealthAnalytics';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { subDays } from 'date-fns';
import healthAnalyticsGraphic from '@/assets/health-analytics-graphic.jpg';

export const HealthAnalyticsCompact = () => {
  const [totalAnalyses, setTotalAnalyses] = useState(0);
  const [recentCount, setRecentCount] = useState(0);
  const [highSeverityCount, setHighSeverityCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user]);

  const loadStats = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('health_profiles')
        .select('severity, created_at, symptoms')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        setTotalAnalyses(data.length);
        setHighSeverityCount(data.filter(p => p.severity === 'high').length);
        const weekAgo = subDays(new Date(), 7);
        setRecentCount(data.filter(p => new Date(p.created_at) >= weekAgo).length);
      }
    } catch (error) {
      console.error('Error loading health stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Card 
        onClick={() => setIsOpen(true)}
        className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden border-0 bg-gradient-to-br from-card to-card/80 cursor-pointer"
      >
        <div className="h-48 overflow-hidden bg-muted relative">
          <img 
            src={healthAnalyticsGraphic} 
            alt="Health Analytics" 
            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" 
          />
          {highSeverityCount > 0 && (
            <div className="absolute top-3 right-3 bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              {highSeverityCount} Alert{highSeverityCount > 1 ? 's' : ''}
            </div>
          )}
        </div>
        <CardContent className="p-5 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Activity className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg">Health Analytics</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            {isLoading 
              ? 'Loading...' 
              : totalAnalyses === 0 
                ? 'No health data yet — start your first symptom check' 
                : `${totalAnalyses} analyses · ${recentCount} this week`}
          </p>
          <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-full font-semibold text-sm group-hover:shadow-lg transition-shadow">
            <TrendingUp className="w-4 h-4" />
            View Insights
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto p-6">
          <div className="mb-4">
            <h2 className="text-2xl font-bold">Health Analytics</h2>
            <p className="text-muted-foreground">Visualize your symptom history and health trends</p>
          </div>
          <HealthAnalytics />
        </DialogContent>
      </Dialog>
    </>
  );
};
