import { useState, useEffect } from 'react';
import { Droplets, Dumbbell, Stethoscope, Pill, Utensils, Moon, BedDouble, Bell, Plus, Trash2, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface NotificationPreference {
  id: string;
  notification_type: string;
  enabled: boolean;
  scheduled_time: string;
}

const NOTIFICATION_TYPES = [
  { value: 'water', label: 'Drink Water', icon: Droplets, color: 'text-blue-500', bgColor: 'bg-blue-500/10', description: 'Stay hydrated throughout the day' },
  { value: 'exercise', label: 'Exercise', icon: Dumbbell, color: 'text-green-500', bgColor: 'bg-green-500/10', description: 'Regular physical activity reminder' },
  { value: 'diagnosis', label: 'Health Check', icon: Stethoscope, color: 'text-purple-500', bgColor: 'bg-purple-500/10', description: 'Regular health diagnosis reminder' },
  { value: 'medication', label: 'Medication', icon: Pill, color: 'text-primary', bgColor: 'bg-primary/10', description: 'Take your prescribed medications' },
  { value: 'meal', label: 'Meal Time', icon: Utensils, color: 'text-orange-500', bgColor: 'bg-orange-500/10', description: 'Healthy eating schedule' },
  { value: 'rest', label: 'Rest Break', icon: BedDouble, color: 'text-amber-500', bgColor: 'bg-amber-500/10', description: 'Take breaks to recharge' },
  { value: 'sleep', label: 'Sleep Time', icon: Moon, color: 'text-indigo-500', bgColor: 'bg-indigo-500/10', description: 'Get quality sleep' },
];

export const NotificationSettings = () => {
  const [preferences, setPreferences] = useState<NotificationPreference[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newType, setNewType] = useState('');
  const [newTime, setNewTime] = useState('09:00');
  const { user } = useAuth();

  const fetchPreferences = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', user.id)
      .order('scheduled_time');

    if (!error && data) {
      setPreferences(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPreferences();
  }, [user]);

  const handleToggle = async (id: string, enabled: boolean) => {
    setSaving(true);
    const { error } = await supabase
      .from('notification_preferences')
      .update({ enabled })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update notification');
    } else {
      setPreferences(prev => 
        prev.map(p => p.id === id ? { ...p, enabled } : p)
      );
      toast.success(enabled ? 'Reminder enabled' : 'Reminder disabled');
    }
    setSaving(false);
  };

  const handleTimeChange = async (id: string, time: string) => {
    setSaving(true);
    const formattedTime = `${time}:00`;
    
    const { error } = await supabase
      .from('notification_preferences')
      .update({ scheduled_time: formattedTime })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update time');
    } else {
      setPreferences(prev => 
        prev.map(p => p.id === id ? { ...p, scheduled_time: formattedTime } : p)
      );
      toast.success('Time updated');
    }
    setSaving(false);
  };

  const handleAddPreference = async () => {
    if (!user || !newType) {
      toast.error('Please select a reminder type');
      return;
    }

    setSaving(true);
    const formattedTime = `${newTime}:00`;

    const { data, error } = await supabase
      .from('notification_preferences')
      .insert({
        user_id: user.id,
        notification_type: newType,
        scheduled_time: formattedTime,
        enabled: true,
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        toast.error('You already have this type of reminder');
      } else {
        toast.error('Failed to add reminder');
      }
    } else if (data) {
      setPreferences(prev => [...prev, data]);
      setNewType('');
      setNewTime('09:00');
      toast.success('Reminder added successfully');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    const { error } = await supabase
      .from('notification_preferences')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Failed to delete reminder');
    } else {
      setPreferences(prev => prev.filter(p => p.id !== id));
      toast.success('Reminder deleted');
    }
    setSaving(false);
  };

  const getTypeConfig = (type: string) => {
    return NOTIFICATION_TYPES.find(t => t.value === type) || {
      value: type,
      label: type,
      icon: Bell,
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
      description: 'Custom reminder',
    };
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    return `${hours}:${minutes}`;
  };

  if (loading) {
    return (
      <Card className="card-shadow">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Health Reminders</CardTitle>
              <CardDescription>Loading your preferences...</CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="card-shadow">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
            <Bell className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle>Health Reminders</CardTitle>
            <CardDescription>Set up personalized health notifications</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add New Reminder */}
        <div className="p-4 border border-dashed rounded-lg bg-muted/30">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add New Reminder
          </h4>
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={newType} onValueChange={setNewType}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Select reminder type" />
              </SelectTrigger>
              <SelectContent>
                {NOTIFICATION_TYPES.map((type) => {
                  const Icon = type.icon;
                  return (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${type.color}`} />
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <Input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-32"
              />
            </div>
            <Button onClick={handleAddPreference} disabled={saving || !newType}>
              <Plus className="w-4 h-4 mr-2" />
              Add
            </Button>
          </div>
        </div>

        {/* Existing Preferences */}
        {preferences.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No reminders set up yet</p>
            <p className="text-sm">Add your first health reminder above</p>
          </div>
        ) : (
          <div className="space-y-3">
            {preferences.map((pref) => {
              const config = getTypeConfig(pref.notification_type);
              const Icon = config.icon;
              return (
                <div
                  key={pref.id}
                  className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${
                    pref.enabled ? 'bg-card' : 'bg-muted/30 opacity-60'
                  }`}
                >
                  <div className={`w-12 h-12 ${config.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-6 h-6 ${config.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{config.label}</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">{config.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Input
                      type="time"
                      value={formatTime(pref.scheduled_time)}
                      onChange={(e) => handleTimeChange(pref.id, e.target.value)}
                      className="w-28"
                      disabled={saving}
                    />
                    <Switch
                      checked={pref.enabled}
                      onCheckedChange={(checked) => handleToggle(pref.id, checked)}
                      disabled={saving}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(pref.id)}
                      disabled={saving}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

