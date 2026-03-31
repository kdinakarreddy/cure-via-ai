import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { Activity, TrendingUp, AlertTriangle, Heart } from 'lucide-react';
import { SkeletonCard } from '@/components/ui/skeleton-components';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

interface HealthProfile {
  id: string;
  symptoms: string;
  analysis: string;
  severity: 'low' | 'medium' | 'high';
  created_at: string;
}

const SEVERITY_COLORS = {
  low: 'hsl(var(--secondary))',
  medium: 'hsl(var(--accent))',
  high: 'hsl(var(--destructive))'
};

const PIE_COLORS = ['hsl(174, 75%, 40%)', 'hsl(260, 35%, 67%)', 'hsl(0, 84%, 60%)'];

export const HealthAnalytics = () => {
  const { user } = useAuth();
  const [healthProfiles, setHealthProfiles] = useState<HealthProfile[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadHealthData();
    }
  }, [user]);

  const loadHealthData = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('health_profiles')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setHealthProfiles((data || []) as HealthProfile[]);
    } catch (error) {
      console.error('Error loading health data:', error);
    } finally {
      setIsInitialLoading(false);
    }
  };

  // Calculate severity distribution for pie chart
  const severityData = () => {
    const counts = { low: 0, medium: 0, high: 0 };
    healthProfiles.forEach(p => {
      if (p.severity && counts.hasOwnProperty(p.severity)) {
        counts[p.severity]++;
      }
    });
    return [
      { name: 'Low', value: counts.low, color: PIE_COLORS[0] },
      { name: 'Medium', value: counts.medium, color: PIE_COLORS[1] },
      { name: 'High', value: counts.high, color: PIE_COLORS[2] }
    ].filter(d => d.value > 0);
  };

  // Calculate weekly trend data
  const weeklyTrendData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, 'EEE'),
        fullDate: format(date, 'yyyy-MM-dd'),
        low: 0,
        medium: 0,
        high: 0,
        total: 0
      };
    });

    healthProfiles.forEach(profile => {
      const profileDate = format(new Date(profile.created_at), 'yyyy-MM-dd');
      const dayData = last7Days.find(d => d.fullDate === profileDate);
      if (dayData && profile.severity) {
        dayData[profile.severity]++;
        dayData.total++;
      }
    });

    return last7Days;
  };

  // Calculate monthly analysis count
  const monthlyData = () => {
    const months: { [key: string]: number } = {};
    healthProfiles.forEach(profile => {
      const month = format(new Date(profile.created_at), 'MMM yyyy');
      months[month] = (months[month] || 0) + 1;
    });

    return Object.entries(months).slice(-6).map(([month, count]) => ({
      month,
      analyses: count
    }));
  };

  // Calculate summary stats
  const stats = {
    total: healthProfiles.length,
    highSeverity: healthProfiles.filter(p => p.severity === 'high').length,
    recentWeek: healthProfiles.filter(p => {
      const profileDate = new Date(p.created_at);
      const weekAgo = subDays(new Date(), 7);
      return profileDate >= weekAgo;
    }).length,
    avgPerWeek: healthProfiles.length > 0 
      ? (healthProfiles.length / Math.max(1, Math.ceil((Date.now() - new Date(healthProfiles[0]?.created_at).getTime()) / (7 * 24 * 60 * 60 * 1000)))).toFixed(1)
      : '0'
  };

  if (isInitialLoading) {
    return (
      <div className="space-y-6">
        <SkeletonCard lines={4} showHeader={true} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SkeletonCard lines={6} showHeader={true} />
          <SkeletonCard lines={6} showHeader={true} />
        </div>
      </div>
    );
  }

  if (healthProfiles.length === 0) {
    return (
      <Card className="card-shadow">
        <CardContent className="p-8 text-center">
          <Activity className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="font-semibold text-lg mb-2">No Health Data Yet</h3>
          <p className="text-muted-foreground mb-4">
            Use the AI Symptom Checker and have a conversation (at least 4 messages). Your analysis will be saved automatically.
          </p>
          <a 
            href="/symptom-checker" 
            className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
          >
            <Activity className="w-4 h-4" />
            Open Symptom Checker
          </a>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="card-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Activity className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Analyses</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.highSeverity}</p>
                <p className="text-xs text-muted-foreground">High Severity</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.recentWeek}</p>
                <p className="text-xs text-muted-foreground">This Week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                <Heart className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.avgPerWeek}</p>
                <p className="text-xs text-muted-foreground">Avg/Week</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Severity Distribution Pie Chart */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Severity Distribution</CardTitle>
            <CardDescription>Breakdown of your symptom severity levels</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData()}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {severityData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Trend Line Chart */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Weekly Activity</CardTitle>
            <CardDescription>Symptom checks over the past 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyTrendData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    allowDecimals={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Bar Chart */}
      {monthlyData().length > 1 && (
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Monthly Trend</CardTitle>
            <CardDescription>Number of health analyses per month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    allowDecimals={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar 
                    dataKey="analyses" 
                    fill="hsl(var(--secondary))" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
