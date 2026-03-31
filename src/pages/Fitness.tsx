import { useNavigate } from 'react-router-dom';
import { Heart, Plus, User, Dumbbell, LogOut, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WaterIntakeCompact } from '@/components/health/WaterIntakeCompact';
import WorkoutTrackerCompact from '@/components/fitness/WorkoutTrackerCompact';
import SunlightTrackerCompact from '@/components/fitness/SunlightTrackerCompact';
import MeditationTrackerCompact from '@/components/fitness/MeditationTrackerCompact';
import StepCounterCompact from '@/components/fitness/StepCounterCompact';
import { FitnessCustomizer } from '@/components/fitness/FitnessCustomizer';

import { useFitnessPreferences } from '@/hooks/useFitnessPreferences';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LoadingOverlay } from '@/components/loading/LoadingOverlay';
import { useEffect, useRef, useCallback } from 'react';
import logo from '@/assets/logo-icon.png';
import { TrackerType } from '@/hooks/useFitnessPreferences';

const Fitness = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { session, isLoading } = useAuth();
  const { enabledTrackers, isLoading: prefsLoading } = useFitnessPreferences();
  const trackerRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!isLoading && !session) {
      navigate('/auth', { replace: true });
    }
  }, [session, isLoading, navigate]);

  if (isLoading || prefsLoading) {
    return <LoadingOverlay message="Loading fitness..." submessage="Preparing your wellness data" fullScreen />;
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({ title: 'Signed out', description: 'You have been signed out successfully' });
    navigate('/auth', { replace: true });
  };

  const handleScrollToTracker = (type: TrackerType) => {
    setTimeout(() => {
      trackerRefs.current[type]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  };

  const mainTrackers = (['workout', 'sunlight', 'meditation'] as const).filter(t => enabledTrackers.includes(t));
  const sideTrackers = (['water', 'steps'] as const).filter(t => enabledTrackers.includes(t));

  const trackerComponents: Record<string, React.ReactNode> = {
    workout: <div key="workout" ref={(el) => { trackerRefs.current['workout'] = el; }}><WorkoutTrackerCompact /></div>,
    sunlight: <div key="sunlight" ref={(el) => { trackerRefs.current['sunlight'] = el; }}><SunlightTrackerCompact /></div>,
    meditation: <div key="meditation" ref={(el) => { trackerRefs.current['meditation'] = el; }}><MeditationTrackerCompact /></div>,
    water: <div key="water" ref={(el) => { trackerRefs.current['water'] = el; }}><WaterIntakeCompact /></div>,
    steps: <div key="steps" ref={(el) => { trackerRefs.current['steps'] = el; }}><StepCounterCompact /></div>,
  };

  return (
    <div className="min-h-screen bg-background relative">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
            <img src={logo} alt="CureVia.Ai" className="h-10 w-auto" />
            <h1 className="text-xl font-bold text-destructive-foreground">CureVia.Ai</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon"><Bell className="w-5 h-5" /></Button>
            <Button variant="ghost" size="icon" onClick={() => navigate('/profile')}><User className="w-5 h-5" /></Button>
            <Button variant="ghost" size="icon" onClick={handleSignOut}><LogOut className="w-5 h-5" /></Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden z-10">
        <div className="absolute inset-0 hero-gradient opacity-95" />
        <div className="relative container mx-auto px-4 py-12">
          <div className="text-white text-center">
            <Dumbbell className="w-16 h-16 mx-auto mb-4 animate-pulse" />
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Your Fitness Hub</h2>
            <p className="text-lg opacity-90 max-w-2xl mx-auto">
              Track your hydration, monitor your wellness, and stay on top of your fitness goals.
            </p>
          </div>
        </div>
      </section>

      {/* Customizer */}
      <section className="container mx-auto px-4 py-6 relative z-10">
        <FitnessCustomizer />
      </section>

      {/* Fitness Trackers */}
      <section className="container mx-auto px-4 pb-8 relative z-10">
        {enabledTrackers.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Dumbbell className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="text-lg font-medium">No trackers selected</p>
            <p className="text-sm">Toggle on some trackers above to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {mainTrackers.map(t => trackerComponents[t])}
            </div>
            <div className="space-y-4">
              {sideTrackers.map(t => trackerComponents[t])}
            </div>
          </div>
        )}
      </section>



      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-around py-2">
            <Button variant="ghost" className="flex-col h-auto py-3 px-2" onClick={() => navigate('/dashboard')}>
              <Heart className="w-5 h-5 mb-1" /><span className="text-xs">Home</span>
            </Button>
            <Button variant="ghost" className="flex-col h-auto py-3 px-2" onClick={() => navigate('/symptom-checker')}>
              <Plus className="w-5 h-5 mb-1" /><span className="text-xs">Symptoms</span>
            </Button>
            <Button variant="ghost" className="flex-col h-auto py-3 px-2 text-primary">
              <Dumbbell className="w-5 h-5 mb-1" /><span className="text-xs">Fitness</span>
            </Button>
            <Button variant="ghost" className="flex-col h-auto py-3 px-2" onClick={() => navigate('/profile')}>
              <User className="w-5 h-5 mb-1" /><span className="text-xs">Profile</span>
            </Button>
          </div>
        </div>
      </nav>
      <div className="h-20" />
    </div>
  );
};

export default Fitness;
