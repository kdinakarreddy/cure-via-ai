import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sun, Play, CheckCircle2, Timer, Heart,
  Lightbulb, Zap, Brain, Activity, Sparkles, Eye, Shield, Bone, Video
} from 'lucide-react';
import { VideoTab } from './VideoTab';
import { motion, AnimatePresence } from 'framer-motion';

import sunlightImg from '@/assets/sunlight-exposure.jpg';

interface SunlightExercise {
  id: string;
  name: string;
  category: 'morning' | 'midday' | 'evening';
  duration: number;
  completed: boolean;
}

interface SunlightCategory {
  id: 'morning' | 'midday' | 'evening';
  name: string;
  timeRange: string;
  insight: string;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
  benefits: string[];
  tips: string[];
  exercises: SunlightExercise[];
}

const initialCategories: SunlightCategory[] = [
  {
    id: 'morning',
    name: 'Morning Sun',
    timeRange: '6 AM – 9 AM',
    insight: 'Best for Vitamin D synthesis and circadian rhythm reset.',
    icon: <Sun className="w-6 h-6" />,
    gradientFrom: 'from-amber-400',
    gradientTo: 'to-orange-500',
    benefits: [
      'Boosts Vitamin D production essential for bone health and immunity',
      'Resets circadian rhythm for better sleep quality at night',
      'Increases serotonin levels to improve mood and reduce depression',
      'Enhances metabolism and supports healthy weight management',
      'Reduces risk of seasonal affective disorder (SAD)'
    ],
    tips: [
      'Expose arms and face for at least 15 minutes',
      'Avoid sunscreen for the first 15–20 minutes for Vitamin D',
      'Combine with a morning walk for dual benefits',
      'Stay hydrated — sunlight increases body temperature',
      'Best done barefoot on grass for grounding benefits'
    ],
    exercises: [
      { id: 's1', name: 'Sun Salutation Stretch', category: 'morning', duration: 180, completed: false },
      { id: 's2', name: 'Standing Meditation in Sunlight', category: 'morning', duration: 300, completed: false },
      { id: 's3', name: 'Morning Sun Walk (15 min)', category: 'morning', duration: 900, completed: false },
    ]
  },
  {
    id: 'midday',
    name: 'Midday Glow',
    timeRange: '10 AM – 2 PM',
    insight: 'Peak UVB rays for maximum Vitamin D — use caution.',
    icon: <Eye className="w-6 h-6" />,
    gradientFrom: 'from-yellow-400',
    gradientTo: 'to-amber-500',
    benefits: [
      'Highest UVB intensity for efficient Vitamin D synthesis',
      'Improves calcium absorption strengthening bones and teeth',
      'Supports immune system regulation and reduces inflammation',
      'Enhances alertness and cognitive performance during work hours',
      'May help lower blood pressure through nitric oxide release'
    ],
    tips: [
      'Limit exposure to 10–15 minutes to avoid sunburn',
      'Wear sunglasses to protect eyes from intense UV',
      'Apply sunscreen after initial Vitamin D exposure period',
      'Seek shade if skin starts to feel warm or tingly',
      'Stay well hydrated with water or electrolyte drinks'
    ],
    exercises: [
      { id: 's4', name: 'Outdoor Desk Stretch Break', category: 'midday', duration: 120, completed: false },
      { id: 's5', name: 'Balcony Breathing Exercise', category: 'midday', duration: 180, completed: false },
      { id: 's6', name: 'Mindful Sun Gazing (Eyes Closed)', category: 'midday', duration: 120, completed: false },
    ]
  },
  {
    id: 'evening',
    name: 'Golden Hour',
    timeRange: '4 PM – 6 PM',
    insight: 'Gentle warmth for relaxation and stress relief.',
    icon: <Shield className="w-6 h-6" />,
    gradientFrom: 'from-orange-400',
    gradientTo: 'to-red-400',
    benefits: [
      'Soft light reduces eye strain and promotes relaxation',
      'Signals the body to prepare for restful sleep',
      'Lowers cortisol levels reducing stress and anxiety',
      'Warm tones boost melatonin production for better sleep',
      'Gentle exposure is safe for sensitive skin types'
    ],
    tips: [
      'Perfect time for outdoor yoga or tai chi',
      'Watch the sunset for mental health and gratitude practice',
      'Combine with a light evening walk for circulation',
      'Use this time for journaling or reflection outdoors',
      'No sunscreen needed — UV is minimal during golden hour'
    ],
    exercises: [
      { id: 's7', name: 'Sunset Yoga Flow', category: 'evening', duration: 300, completed: false },
      { id: 's8', name: 'Evening Gratitude Walk', category: 'evening', duration: 600, completed: false },
      { id: 's9', name: 'Relaxation Breathing in Warm Light', category: 'evening', duration: 180, completed: false },
    ]
  }
];

const TOTAL_EXERCISES = 9;

interface SunlightTrackerFullProps {
  onProgressUpdate?: (completedCount: number) => void;
}

const SunlightTrackerFull = ({ onProgressUpdate }: SunlightTrackerFullProps) => {
  const [categories, setCategories] = useState<SunlightCategory[]>(initialCategories);
  const [selectedCategory, setSelectedCategory] = useState<SunlightCategory>(categories[0]);
  const [activeExercise, setActiveExercise] = useState<SunlightExercise | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const totalCompleted = categories.reduce(
      (acc, c) => acc + c.exercises.filter(e => e.completed).length, 0
    );
    onProgressUpdate?.(totalCompleted);
  }, [categories, onProgressUpdate]);

  useEffect(() => {
    return () => { if (intervalId) clearInterval(intervalId); };
  }, [intervalId]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateProgress = (cat: SunlightCategory) => {
    const completed = cat.exercises.filter(e => e.completed).length;
    return (completed / cat.exercises.length) * 100;
  };

  const startExercise = (exercise: SunlightExercise) => {
    if (intervalId) clearInterval(intervalId);
    setActiveExercise(exercise);
    setTimeRemaining(exercise.duration);
    setIsRunning(true);

    const id = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(id);
          completeExercise(exercise);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    setIntervalId(id);
  };

  const completeExercise = (exercise: SunlightExercise) => {
    setCategories(prev => {
      const updated = prev.map(cat => ({
        ...cat,
        exercises: cat.exercises.map(ex =>
          ex.id === exercise.id ? { ...ex, completed: true } : ex
        )
      }));
      const updatedSelected = updated.find(c => c.id === selectedCategory.id);
      if (updatedSelected) setSelectedCategory(updatedSelected);
      return updated;
    });
    setIsRunning(false);
    setActiveExercise(null);
  };

  const getTotalProgress = () => {
    const total = categories.reduce((acc, c) => acc + c.exercises.length, 0);
    const completed = categories.reduce((acc, c) => acc + c.exercises.filter(e => e.completed).length, 0);
    return total > 0 ? (completed / total) * 100 : 0;
  };

  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader className="pb-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white relative overflow-hidden">
        {/* Animated sun rays */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute top-1/2 left-1/2 w-1 bg-white/10 origin-bottom"
              style={{
                height: '200%',
                rotate: `${i * 45}deg`,
                transformOrigin: '50% 0%',
              }}
              animate={{ opacity: [0.05, 0.15, 0.05] }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.3 }}
            />
          ))}
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              >
                <Sun className="w-6 h-6" />
              </motion.div>
            </div>
            <div>
              <CardTitle className="text-xl">Sunlight Tracker</CardTitle>
              <p className="text-white/80 text-sm">Harness the power of sunlight</p>
            </div>
          </div>
          <Badge className="bg-white/20 text-white border-0 text-sm">
            {Math.round(getTotalProgress())}% Complete
          </Badge>
        </div>

        <div className="relative z-10 mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-white/80">Today's Sun Sessions</span>
            <span className="font-medium">
              {categories.reduce((acc, c) => acc + c.exercises.filter(e => e.completed).length, 0)}/{TOTAL_EXERCISES} activities
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/20 overflow-hidden">
            <motion.div
              className="h-full bg-white rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${getTotalProgress()}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-border">
          {/* Category Selection */}
          <div className="p-4">
            <h3 className="font-semibold text-sm text-muted-foreground mb-3 px-1">SUN SESSIONS</h3>
            <div className="space-y-2">
              {categories.map((cat) => {
                const progress = calculateProgress(cat);
                const isSelected = selectedCategory.id === cat.id;
                return (
                  <motion.div
                    key={cat.id}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedCategory(cat)}
                    className={`p-3 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-primary/10 border-2 border-primary'
                        : 'bg-muted/50 border-2 border-transparent hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${cat.gradientFrom} ${cat.gradientTo} flex items-center justify-center text-white`}>
                        {cat.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{cat.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {cat.exercises.filter(e => e.completed).length}/{cat.exercises.length}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{cat.timeRange}</p>
                        <div className="h-1.5 rounded-full bg-muted mt-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${cat.gradientFrom} ${cat.gradientTo}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 p-4">
            <Tabs defaultValue="exercises" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-4">
                <TabsTrigger value="exercises" className="text-xs sm:text-sm">
                  <Activity className="w-4 h-4 mr-1.5" />
                  Activities
                </TabsTrigger>
                <TabsTrigger value="benefits" className="text-xs sm:text-sm">
                  <Zap className="w-4 h-4 mr-1.5" />
                  Benefits
                </TabsTrigger>
                <TabsTrigger value="tips" className="text-xs sm:text-sm">
                  <Lightbulb className="w-4 h-4 mr-1.5" />
                  Pro Tips
                </TabsTrigger>
                <TabsTrigger value="videos" className="text-xs sm:text-sm">
                  <Video className="w-4 h-4 mr-1.5" />
                  Videos
                </TabsTrigger>
              </TabsList>

              {/* Exercises Tab */}
              <TabsContent value="exercises" className="mt-0">
                <div className="relative mb-4 h-32 rounded-xl overflow-hidden">
                  <img
                    src={sunlightImg}
                    alt={selectedCategory.name}
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-r ${selectedCategory.gradientFrom} ${selectedCategory.gradientTo} opacity-50`} />
                  {/* Animated sun rays overlay */}
                  <div className="absolute inset-0 overflow-hidden">
                    {[...Array(6)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-px bg-white/30"
                        style={{
                          height: '150%',
                          left: `${15 + i * 15}%`,
                          top: '-25%',
                          rotate: `${-15 + i * 6}deg`,
                        }}
                        animate={{ opacity: [0, 0.4, 0], y: ['-10%', '10%'] }}
                        transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}
                      />
                    ))}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Sun className="w-8 h-8 mx-auto mb-1 drop-shadow-lg" />
                      </motion.div>
                      <h3 className="text-xl font-bold">{selectedCategory.name}</h3>
                      <p className="text-sm opacity-90">{selectedCategory.timeRange}</p>
                    </div>
                  </div>
                </div>

                <ScrollArea className="h-[280px] pr-3">
                  <div className="space-y-3">
                    {selectedCategory.exercises.map((exercise) => (
                      <motion.div
                        key={exercise.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-xl border transition-all ${
                          exercise.completed
                            ? 'bg-green-500/10 border-green-500/30'
                            : 'bg-card hover:bg-accent/30 border-border'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {exercise.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-muted-foreground flex-shrink-0" />
                            )}
                            <div>
                              <p className={`font-medium text-sm ${exercise.completed ? 'line-through text-muted-foreground' : ''}`}>
                                {exercise.name}
                              </p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <Timer className="w-3 h-3" />
                                {formatTime(exercise.duration)}
                              </p>
                            </div>
                          </div>
                          {!exercise.completed && (
                            <Button
                              size="sm"
                              onClick={(e) => { e.stopPropagation(); startExercise(exercise); }}
                              disabled={isRunning}
                              className={`bg-gradient-to-r ${selectedCategory.gradientFrom} ${selectedCategory.gradientTo} text-white border-0`}
                            >
                              <Play className="w-4 h-4 mr-1" />
                              Start
                            </Button>
                          )}
                        </div>

                        <AnimatePresence>
                          {activeExercise?.id === exercise.id && isRunning && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="mt-4 pt-4 border-t border-border"
                            >
                              <div className="text-center">
                                <motion.div
                                  animate={{ scale: [1, 1.2, 1], rotate: [0, 15, -15, 0] }}
                                  transition={{ duration: 2, repeat: Infinity }}
                                >
                                  <Sun className="w-8 h-8 text-amber-500 mx-auto" />
                                </motion.div>
                                <p className="text-3xl font-bold text-amber-500 mt-2">
                                  {formatTime(timeRemaining)}
                                </p>
                                <p className="text-sm text-muted-foreground">remaining</p>
                                <Progress
                                  value={((exercise.duration - timeRemaining) / exercise.duration) * 100}
                                  className="mt-3 h-2"
                                />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Benefits Tab */}
              <TabsContent value="benefits" className="mt-0">
                <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200/50 dark:border-amber-800/30 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <h4 className="font-semibold text-amber-800 dark:text-amber-300">Why {selectedCategory.name}?</h4>
                  </div>
                  <p className="text-sm text-amber-700 dark:text-amber-400">{selectedCategory.insight}</p>
                </div>

                <ScrollArea className="h-[280px] pr-3">
                  <div className="space-y-3">
                    {selectedCategory.benefits.map((benefit, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                      >
                        <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${selectedCategory.gradientFrom} ${selectedCategory.gradientTo} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                          {index + 1}
                        </div>
                        <p className="text-sm text-foreground">{benefit}</p>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Tips Tab */}
              <TabsContent value="tips" className="mt-0">
                <div className="p-4 rounded-xl bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/30 border border-yellow-200/50 dark:border-yellow-800/30 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    <h4 className="font-semibold text-yellow-800 dark:text-yellow-300">Sun Safety Tips</h4>
                  </div>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400">Maximize benefits from your {selectedCategory.name.toLowerCase()} session</p>
                </div>

                <ScrollArea className="h-[280px] pr-3">
                  <div className="space-y-3">
                    {selectedCategory.tips.map((tip, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                      >
                        <Lightbulb className="w-5 h-5 flex-shrink-0 text-amber-500" />
                        <p className="text-sm text-foreground">{tip}</p>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Videos Tab */}
              <TabsContent value="videos" className="mt-0">
                <VideoTab trackerType="sunlight" />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SunlightTrackerFull;
