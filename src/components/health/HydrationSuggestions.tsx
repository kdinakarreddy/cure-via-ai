import { Lightbulb, Leaf, Clock, Apple, Coffee, Thermometer } from 'lucide-react';
import waterBottleImage from '@/assets/water-bottle-infused.jpg';

interface Suggestion {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const suggestions: Suggestion[] = [
  {
    icon: <Clock className="w-4 h-4" />,
    title: "Start your morning right",
    description: "Drink a glass of water as soon as you wake up to kickstart your metabolism."
  },
  {
    icon: <Leaf className="w-4 h-4" />,
    title: "Add natural flavors",
    description: "Infuse water with cucumber, mint, or lemon for a refreshing twist."
  },
  {
    icon: <Apple className="w-4 h-4" />,
    title: "Eat water-rich foods",
    description: "Include watermelon, cucumber, and oranges in your diet for extra hydration."
  },
  {
    icon: <Coffee className="w-4 h-4" />,
    title: "Balance caffeine intake",
    description: "For every cup of coffee, drink an extra glass of water to stay balanced."
  },
  {
    icon: <Thermometer className="w-4 h-4" />,
    title: "Adjust for activity",
    description: "Increase water intake during exercise or hot weather conditions."
  }
];

export const HydrationSuggestions = () => {
  return (
    <div className="mt-6 p-5 rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-cyan-950/30 border border-emerald-200/50 dark:border-emerald-800/30">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Lightbulb className="w-4 h-4 text-white" />
        </div>
        <h4 className="font-semibold text-foreground">Hydration Tips</h4>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        {/* Image Card */}
        <div className="relative overflow-hidden rounded-xl aspect-[3/4] md:aspect-auto md:row-span-2">
          <img 
            src={waterBottleImage} 
            alt="Infused water with cucumber, mint and lemon" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <p className="text-white font-medium text-sm">
              ✨ Pro tip: Infuse your water with fruits and herbs for added flavor and nutrients!
            </p>
          </div>
        </div>
        
        {/* Suggestions List */}
        <div className="space-y-3">
          {suggestions.map((suggestion, index) => (
            <div 
              key={index}
              className="flex gap-3 p-3 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-white/10 transition-colors cursor-default"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-900/50 dark:to-blue-900/50 flex items-center justify-center text-sky-600 dark:text-sky-400">
                {suggestion.icon}
              </div>
              <div className="min-w-0">
                <h5 className="text-sm font-medium text-foreground">{suggestion.title}</h5>
                <p className="text-xs text-muted-foreground line-clamp-2">{suggestion.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
