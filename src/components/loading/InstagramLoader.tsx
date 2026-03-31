import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';

interface InstagramLoaderProps {
  onLoadComplete?: () => void;
  minDuration?: number;
}

export const InstagramLoader = ({ onLoadComplete, minDuration = 2000 }: InstagramLoaderProps) => {
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / minDuration) * 100, 100);
      setProgress(newProgress);

      if (newProgress >= 100) {
        clearInterval(interval);
        setFadeOut(true);
        setTimeout(() => {
          onLoadComplete?.();
        }, 500);
      }
    }, 16);

    return () => clearInterval(interval);
  }, [minDuration, onLoadComplete]);

  return (
    <div 
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-all duration-500 ${
        fadeOut ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
    >
      {/* Animated mesh gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-background to-secondary/8" />
        
        {/* Rotating gradient orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]">
          <div className="absolute inset-0 animate-spin-slow">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-secondary/20 rounded-full blur-3xl" />
          </div>
          <div className="absolute inset-0 animate-spin-reverse">
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-24 h-24 bg-accent/15 rounded-full blur-2xl" />
            <div className="absolute top-1/2 right-0 -translate-y-1/2 w-24 h-24 bg-primary/15 rounded-full blur-2xl" />
          </div>
        </div>
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Health-themed animated logo */}
        <div className="relative">
          {/* Outer pulsing heartbeat rings */}
          <div className="absolute inset-0 -m-12 rounded-full border-2 border-destructive/20 animate-heartbeat-ring" />
          <div className="absolute inset-0 -m-8 rounded-full border border-destructive/30 animate-heartbeat-ring" style={{ animationDelay: '0.2s' }} />
          <div className="absolute inset-0 -m-4 rounded-full border border-primary/40 animate-heartbeat-ring" style={{ animationDelay: '0.4s' }} />
          
          {/* Glow effect */}
          <div className="absolute inset-0 -m-2 rounded-full bg-gradient-to-br from-destructive/30 to-primary/30 blur-xl animate-heartbeat-glow" />
          
          {/* Main logo container */}
          <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-card to-card/80 shadow-2xl flex items-center justify-center overflow-hidden border border-border/50">
            {/* Inner gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 to-primary/5" />
            
            {/* Shimmer sweep */}
            <div className="absolute inset-0 -translate-x-full animate-shimmer-sweep bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            
            {/* Animated heart icon */}
            <div className="relative z-10 animate-heartbeat">
              <Heart 
                className="w-14 h-14 text-destructive fill-destructive drop-shadow-lg"
                strokeWidth={1.5}
              />
            </div>
          </div>
          
          {/* ECG heartbeat line */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-40 h-8 overflow-hidden">
            <svg 
              viewBox="0 0 200 40" 
              className="w-full h-full"
              preserveAspectRatio="none"
            >
              <path
                d="M0,20 L30,20 L40,20 L50,5 L60,35 L70,10 L80,30 L90,20 L100,20 L110,20 L120,5 L130,35 L140,10 L150,30 L160,20 L200,20"
                fill="none"
                stroke="url(#ecgGradient)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-ecg-line"
              />
              <defs>
                <linearGradient id="ecgGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="hsl(var(--destructive))" stopOpacity="0" />
                  <stop offset="50%" stopColor="hsl(var(--destructive))" stopOpacity="1" />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Brand name with gradient animation */}
        <h1 className="mt-8 text-3xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_auto] bg-clip-text text-transparent animate-gradient-flow">
            CureVia.Ai
          </span>
        </h1>
        
        {/* Tagline */}
        <p className="mt-2 text-sm text-muted-foreground/80 tracking-wide">
          Your AI Health Companion
        </p>

        {/* Progress section */}
        <div className="mt-8 flex flex-col items-center gap-4">
          {/* Circular progress */}
          <div className="relative w-16 h-16">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="hsl(var(--muted))"
                strokeWidth="6"
                fill="none"
              />
              {/* Progress circle */}
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="url(#progressGradient)"
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${progress * 2.64} 264`}
                className="transition-all duration-100 ease-out"
              />
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="100%" stopColor="hsl(var(--secondary))" />
                </linearGradient>
              </defs>
            </svg>
            {/* Percentage text */}
            <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-foreground">
              {Math.round(progress)}%
            </span>
          </div>

          {/* Loading status text with typing effect */}
          <div className="h-6 flex items-center justify-center">
            <p className="text-sm text-muted-foreground animate-pulse">
              {progress < 25 && "Initializing systems..."}
              {progress >= 25 && progress < 50 && "Connecting to health services..."}
              {progress >= 50 && progress < 75 && "Loading your profile..."}
              {progress >= 75 && progress < 95 && "Almost ready..."}
              {progress >= 95 && "Welcome back!"}
            </p>
          </div>
        </div>

        {/* DNA helix decoration */}
        <div className="absolute -z-10 opacity-20 pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 rounded-full bg-primary animate-dna-float"
              style={{
                left: `${Math.sin(i * 0.8) * 80 + 50}px`,
                top: `${i * 25 - 100}px`,
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
          {[...Array(8)].map((_, i) => (
            <div
              key={`b-${i}`}
              className="absolute w-2 h-2 rounded-full bg-secondary animate-dna-float-reverse"
              style={{
                left: `${Math.sin(i * 0.8 + Math.PI) * 80 + 50}px`,
                top: `${i * 25 - 100}px`,
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
