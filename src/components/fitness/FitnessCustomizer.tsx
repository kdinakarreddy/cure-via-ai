import { useState } from 'react';
import { Settings, Dumbbell, Footprints, Sun, Brain, Droplets, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cn } from "@/lib/utils";
import { useFitnessPreferences, TRACKER_OPTIONS, TrackerType } from '@/hooks/useFitnessPreferences';

const iconMap: Record<string, React.ElementType> = {
  Dumbbell, Footprints, Sun, Brain, Droplets,
};

const trackerColors: Record<TrackerType, { text: string; bg: string }> = {
  workout: { text: 'text-destructive', bg: 'bg-destructive/10' },
  steps: { text: 'text-primary', bg: 'bg-primary/10' },
  sunlight: { text: 'text-orange-400', bg: 'bg-orange-400/10' },
  meditation: { text: 'text-accent', bg: 'bg-accent/10' },
  water: { text: 'text-secondary', bg: 'bg-secondary/10' },
};

export const FitnessCustomizer = () => {
  const [open, setOpen] = useState(false);
  const { enabledTrackers, isLoading, toggleTracker } = useFitnessPreferences();

  if (isLoading) return null;

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="gap-2 border-primary/30 hover:bg-primary/10"
      >
        <Settings className="w-4 h-4 text-primary" />
        Customize Your Trackers
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              Customize Trackers
            </DialogTitle>
            <DialogDescription>
              Add or remove trackers from your fitness screen.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 pt-2">
            {TRACKER_OPTIONS.map((tracker) => {
              const Icon = iconMap[tracker.icon];
              const colors = trackerColors[tracker.type];
              const enabled = enabledTrackers.includes(tracker.type);

              return (
                <button
                  key={tracker.type}
                  onClick={() => toggleTracker(tracker.type)}
                  className={cn(
                    "flex items-center gap-3 w-full px-4 py-3 rounded-xl border transition-all duration-200 text-left",
                    enabled
                      ? "border-border/60 bg-card hover:bg-muted/30"
                      : "border-border/30 bg-muted/10 opacity-60 hover:opacity-80"
                  )}
                >
                  <div className={cn("flex items-center justify-center w-9 h-9 rounded-lg shrink-0", colors.bg)}>
                    <Icon className={cn("w-4 h-4", colors.text)} />
                  </div>
                  <span className="text-sm font-semibold flex-1">{tracker.label}</span>
                  <div className={cn(
                    "flex items-center justify-center w-7 h-7 rounded-full transition-colors",
                    enabled ? "bg-destructive/10 text-destructive" : "bg-secondary/10 text-secondary"
                  )}>
                    {enabled ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
