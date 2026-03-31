import { Heart } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface CompactLoaderProps {
  message?: string;
  submessage?: string;
}

export const CompactLoader = ({ 
  message = "Loading...", 
  submessage 
}: CompactLoaderProps) => {
  return (
    <Card className="w-64 h-64 flex flex-col items-center justify-center gap-4 bg-card/95 backdrop-blur-sm border-primary/20 shadow-xl">
      {/* Beating heart container */}
      <div className="relative">
        {/* Pulse rings */}
        <div className="absolute inset-0 -m-6 rounded-full border border-destructive/20 animate-ping" style={{ animationDuration: '1.5s' }} />
        <div className="absolute inset-0 -m-3 rounded-full border border-destructive/30 animate-ping" style={{ animationDuration: '1.5s', animationDelay: '0.3s' }} />
        
        {/* Glow effect */}
        <div className="absolute inset-0 -m-2 rounded-full bg-destructive/20 blur-lg animate-pulse" />
        
        {/* Heart icon */}
        <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-br from-card to-card/80 shadow-lg flex items-center justify-center border border-border/50">
          <Heart 
            className="w-8 h-8 text-destructive fill-destructive animate-heartbeat drop-shadow-md"
            strokeWidth={1.5}
          />
        </div>
      </div>

      {/* ECG line */}
      <div className="w-32 h-6 overflow-hidden">
        <svg viewBox="0 0 200 40" className="w-full h-full" preserveAspectRatio="none">
          <path
            d="M0,20 L30,20 L40,20 L50,5 L60,35 L70,10 L80,30 L90,20 L100,20 L110,20 L120,5 L130,35 L140,10 L150,30 L160,20 L200,20"
            fill="none"
            stroke="url(#compactEcgGradient)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-ecg-line"
          />
          <defs>
            <linearGradient id="compactEcgGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(var(--destructive))" stopOpacity="0" />
              <stop offset="50%" stopColor="hsl(var(--destructive))" stopOpacity="1" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Loading text */}
      <div className="text-center px-4">
        <p className="text-sm font-medium text-foreground">{message}</p>
        {submessage && (
          <p className="text-xs text-muted-foreground mt-1">{submessage}</p>
        )}
      </div>

      {/* Animated dots */}
      <div className="flex gap-1">
        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
      </div>
    </Card>
  );
};
