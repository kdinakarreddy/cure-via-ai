import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, Heart, Calendar, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SkeletonHealthProfile } from '@/components/ui/skeleton-components';

interface HealthProfile {
  id: string;
  symptoms: string;
  analysis: string;
  recommendations: string | null;
  severity: 'low' | 'medium' | 'high';
  created_at: string;
}
export const HealthProfileCard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [healthProfiles, setHealthProfiles] = useState<HealthProfile[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadHealthProfiles();
    }
  }, [user]);
  const loadHealthProfiles = async () => {
    if (!user) {
      return;
    }
    try {
      const {
        data,
        error
      } = await supabase.from('health_profiles').select('*').eq('user_id', user.id).order('created_at', {
        ascending: false
      });
      if (error) {
        throw error;
      }
      setHealthProfiles((data || []) as HealthProfile[]);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to load health profile data',
        variant: 'destructive'
      });
    } finally {
      setIsInitialLoading(false);
    }
  };
  const handleDelete = async (id: string) => {
    try {
      const {
        error
      } = await supabase.from('health_profiles').delete().eq('id', id);
      if (error) throw error;
      setHealthProfiles(prev => prev.filter(p => p.id !== id));
      toast({
        title: 'Success',
        description: 'Health analysis deleted successfully'
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to delete health analysis',
        variant: 'destructive'
      });
    }
  };
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      case 'low':
        return 'secondary';
      default:
        return 'default';
    }
  };
  const getSeverityIcon = (severity: string) => {
    return severity === 'high' ? <AlertCircle className="w-4 h-4" /> : <Heart className="w-4 h-4" />;
  };
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  if (isInitialLoading) {
    return <SkeletonHealthProfile />;
  }
  if (healthProfiles.length === 0) {
    return <Card>
        
        
      </Card>;
  }
  return <Card>
      <CardHeader>
        <CardTitle>Health Profile</CardTitle>
        <CardDescription>Your symptom analysis and recommendations</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {healthProfiles.map(profile => <div key={profile.id} className="border rounded-lg p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                {getSeverityIcon(profile.severity)}
                <Badge variant={getSeverityColor(profile.severity)}>
                  {profile.severity} severity
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  {formatDate(profile.created_at)}
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(profile.id)} className="h-8 w-8">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-1">Symptoms</h4>
              <p className="text-sm text-muted-foreground">{profile.symptoms}</p>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-1">Analysis</h4>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{profile.analysis}</p>
            </div>

            {profile.recommendations && <div>
                <h4 className="font-semibold text-sm mb-1">Recommendations</h4>
                {(() => {
                  try {
                    const parsed = JSON.parse(profile.recommendations);
                    if (Array.isArray(parsed)) {
                      return (
                        <ul className="text-sm text-muted-foreground space-y-1.5 list-disc list-inside">
                          {parsed.map((item: string, i: number) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      );
                    }
                  } catch {}
                  return <p className="text-sm text-muted-foreground whitespace-pre-wrap">{profile.recommendations}</p>;
                })()}
              </div>}
          </div>)}
      </CardContent>
    </Card>;
};