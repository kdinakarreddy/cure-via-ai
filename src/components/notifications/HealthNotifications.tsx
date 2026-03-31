import { useEffect, useState } from 'react';
import { Droplets, Pill, Utensils, BedDouble, Moon, Bell, X, Dumbbell, Stethoscope, PartyPopper } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { SkeletonNotificationList } from '@/components/ui/skeleton-components';

interface Notification {
  id: string;
  title: string;
  message: string;
  notification_type: string;
  created_at: string;
  is_read: boolean;
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'medication':
      return Pill;
    case 'water':
      return Droplets;
    case 'meal':
      return Utensils;
    case 'rest':
      return BedDouble;
    case 'sleep':
      return Moon;
    case 'exercise':
      return Dumbbell;
    case 'diagnosis':
      return Stethoscope;
    case 'welcome':
      return PartyPopper;
    default:
      return Bell;
  }
};

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'medication':
      return { color: 'text-primary', bgColor: 'bg-primary/10' };
    case 'water':
      return { color: 'text-blue-500', bgColor: 'bg-blue-500/10' };
    case 'meal':
      return { color: 'text-orange-500', bgColor: 'bg-orange-500/10' };
    case 'exercise':
      return { color: 'text-green-500', bgColor: 'bg-green-500/10' };
    case 'diagnosis':
      return { color: 'text-purple-500', bgColor: 'bg-purple-500/10' };
    case 'rest':
      return { color: 'text-amber-500', bgColor: 'bg-amber-500/10' };
    case 'sleep':
      return { color: 'text-indigo-500', bgColor: 'bg-indigo-500/10' };
    case 'welcome':
      return { color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' };
    default:
      return { color: 'text-muted-foreground', bgColor: 'bg-muted' };
  }
};

export const HealthNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const { user } = useAuth();

  const fetchNotifications = async (isInitial = false) => {
    if (!user) {
      if (isInitial) setIsInitialLoading(false);
      return;
    }
    
    const { data, error } = await supabase
      .from('user_notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (!error && data) {
      setNotifications(data);
    }
    if (isInitial) setIsInitialLoading(false);
  };

  useEffect(() => {
    fetchNotifications(true);

    // Subscribe to real-time changes
    if (user) {
      const channel = supabase
        .channel('notifications-realtime')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'user_notifications',
            filter: `user_id=eq.${user.id}`
          },
          () => {
            fetchNotifications(false);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const markAsRead = async (notificationId: string) => {
    await supabase
      .from('user_notifications')
      .update({ is_read: true })
      .eq('id', notificationId);
  };

  const deleteNotification = async (notificationId: string) => {
    await supabase
      .from('user_notifications')
      .delete()
      .eq('id', notificationId);
  };

  if (isInitialLoading) {
    return (
      <Card className="card-shadow">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                <Bell className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <CardTitle>Health Reminders</CardTitle>
                <CardDescription>Stay on track with your wellness goals</CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <SkeletonNotificationList count={3} />
        </CardContent>
      </Card>
    );
  }

  if (notifications.length === 0) {
    return null;
  }
  return (
    <Card className="card-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
              <Bell className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <CardTitle>Health Reminders</CardTitle>
              <CardDescription>Stay on track with your wellness goals</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
            {notifications.length} Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {notifications.map((notification) => {
            const Icon = getNotificationIcon(notification.notification_type);
            const { color, bgColor } = getNotificationColor(notification.notification_type);
            return (
              <div
                key={notification.id}
                className={`flex items-start gap-4 p-4 rounded-lg border transition-smooth cursor-pointer group ${
                  notification.is_read ? 'bg-card/50 opacity-70' : 'bg-card hover:bg-accent/5'
                }`}
                onClick={() => !notification.is_read && markAsRead(notification.id)}
              >
                <div className={`w-12 h-12 ${bgColor} rounded-full flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-smooth`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="font-semibold text-foreground">{notification.title}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notification.id);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{notification.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
