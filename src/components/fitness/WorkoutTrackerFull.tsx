import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Wind, Hand, Dumbbell, Play, CheckCircle2, Clock, Target, Heart,
  Lightbulb, Zap, Brain, Activity, Sparkles, ChevronRight, Timer, Video
} from 'lucide-react';
import { VideoTab } from './VideoTab';
import { motion, AnimatePresence } from 'framer-motion';

import breathingImg from '@/assets/exercise-breathing.jpg';
import handLegsImg from '@/assets/exercise-handlegs.jpg';
import pushUpsImg from '@/assets/exercise-pushups.jpg';

interface Exercise {
  id: string;
  name: string;
  pillar: 'breathing' | 'handlegs' | 'pushups';
  duration: number;
  completed: boolean;
}

interface WorkoutPillar {
  id: 'breathing' | 'handlegs' | 'pushups';
  name: string;
  diseaseTarget: string;
  insight: string;
  icon: React.ReactNode;
  image: string;
  gradientFrom: string;
  gradientTo: string;
  benefits: string[];
  tips: string[];
  exercises: Exercise[];
}

const initialWorkoutPillars: WorkoutPillar[] = [
  {
    id: 'breathing',
    name: 'Breathing',
    diseaseTarget: 'Panic Disorder / Respiratory',
    insight: 'Resolves "Shortness of Breath" symptoms.',
    icon: <Wind className="w-6 h-6" />,
    image: breathingImg,
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-cyan-400',
    benefits: [
      'Reduces stress and anxiety by activating parasympathetic nervous system',
      'Lowers blood pressure and heart rate naturally',
      'Improves oxygen delivery to brain for better focus',
      'Helps manage panic attacks and respiratory conditions',
      'Promotes better sleep quality and relaxation'
    ],
    tips: [
      'Practice in a quiet, comfortable space',
      'Keep your posture straight but relaxed',
      'Start with 5 minutes daily, gradually increase',
      'Best done in the morning or before bed',
      'Use a timer to maintain consistent breathing cycles'
    ],
    exercises: [
      { id: 'b1', name: 'Deep Diaphragmatic Breathing', pillar: 'breathing', duration: 120, completed: false },
      { id: 'b2', name: 'Box Breathing (4-4-4-4)', pillar: 'breathing', duration: 180, completed: false },
      { id: 'b3', name: 'Alternate Nostril Breathing', pillar: 'breathing', duration: 150, completed: false },
    ]
  },
  {
    id: 'handlegs',
    name: 'Hand & Legs',
    diseaseTarget: 'Diabetes / Spondylosis',
    insight: 'Improves circulation and mobility.',
    icon: <Hand className="w-6 h-6" />,
    image: handLegsImg,
    gradientFrom: 'from-orange-500',
    gradientTo: 'to-amber-400',
    benefits: [
      'Enhances blood circulation especially for diabetic patients',
      'Reduces joint stiffness and improves flexibility',
      'Helps manage spondylosis symptoms and back pain',
      'Prevents muscle atrophy from sedentary lifestyle',
      'Improves nerve function and reduces numbness'
    ],
    tips: [
      'Warm up for 2-3 minutes before starting',
      'Move slowly and never force painful movements',
      'Stay hydrated during exercises',
      'Do these exercises 2-3 times daily for best results',
      'Combine with walking for enhanced circulation'
    ],
    exercises: [
      { id: 'h1', name: 'Wrist Rotations', pillar: 'handlegs', duration: 60, completed: false },
      { id: 'h2', name: 'Leg Stretches', pillar: 'handlegs', duration: 90, completed: false },
      { id: 'h3', name: 'Ankle Circles', pillar: 'handlegs', duration: 60, completed: false },
    ]
  },
  {
    id: 'pushups',
    name: 'Push-ups',
    diseaseTarget: 'Postural / Strength',
    insight: 'Safe "Full-Body" solution for any age.',
    icon: <Dumbbell className="w-6 h-6" />,
    image: pushUpsImg,
    gradientFrom: 'from-red-500',
    gradientTo: 'to-rose-400',
    benefits: [
      'Builds upper body strength without equipment',
      'Improves core stability and posture',
      'Boosts metabolism and aids weight management',
      'Strengthens bones and prevents osteoporosis',
      'Can be modified for any fitness level or age'
    ],
    tips: [
      'Start with wall push-ups if you\'re a beginner',
      'Keep your body in a straight line throughout',
      'Breathe in while lowering, out while pushing up',
      'Rest 1-2 minutes between sets',
      'Progress gradually - quality over quantity'
    ],
    exercises: [
      { id: 'p1', name: 'Wall Push-ups (Beginner)', pillar: 'pushups', duration: 60, completed: false },
      { id: 'p2', name: 'Knee Push-ups', pillar: 'pushups', duration: 90, completed: false },
      { id: 'p3', name: 'Standard Push-ups', pillar: 'pushups', duration: 120, completed: false },
    ]
  }
];

interface WorkoutTrackerFullProps {
  onProgressUpdate?: (completedCount: number) => void;
}

const WorkoutTrackerFull = ({ onProgressUpdate }: WorkoutTrackerFullProps) => {
  const [pillars, setPillars] = useState<WorkoutPillar[]>(initialWorkoutPillars);
  const [selectedPillar, setSelectedPillar] = useState<WorkoutPillar>(pillars[0]);
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const totalCompleted = pillars.reduce(
      (acc, p) => acc + p.exercises.filter(e => e.completed).length, 
      0
    );
    onProgressUpdate?.(totalCompleted);
  }, [pillars, onProgressUpdate]);

  useEffect(() => {
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [intervalId]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateProgress = (pillar: WorkoutPillar) => {
    const completed = pillar.exercises.filter(e => e.completed).length;
    return (completed / pillar.exercises.length) * 100;
  };

  const startExercise = (exercise: Exercise) => {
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

  const completeExercise = (exercise: Exercise) => {
    setPillars(prev => {
      const updated = prev.map(pillar => ({
        ...pillar,
        exercises: pillar.exercises.map(ex => 
          ex.id === exercise.id ? { ...ex, completed: true } : ex
        )
      }));
      
      // Update selected pillar too
      const updatedSelected = updated.find(p => p.id === selectedPillar.id);
      if (updatedSelected) setSelectedPillar(updatedSelected);
      
      return updated;
    });
    
    setIsRunning(false);
    setActiveExercise(null);
  };

  const getTotalProgress = () => {
    const totalExercises = pillars.reduce((acc, p) => acc + p.exercises.length, 0);
    const completedExercises = pillars.reduce((acc, p) => acc + p.exercises.filter(e => e.completed).length, 0);
    return totalExercises > 0 ? (completedExercises / totalExercises) * 100 : 0;
  };

  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader className="pb-4 bg-gradient-to-r from-rose-500 to-red-600 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Dumbbell className="w-6 h-6" />
            </div>
            <div>
              <CardTitle className="text-xl">Workout Tracker</CardTitle>
              <p className="text-white/80 text-sm">Build strength, improve health</p>
            </div>
          </div>
          <Badge className="bg-white/20 text-white border-0 text-sm">
            {Math.round(getTotalProgress())}% Complete
          </Badge>
        </div>
        
        {/* Overall Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-white/80">Today's Progress</span>
            <span className="font-medium">
              {pillars.reduce((acc, p) => acc + p.exercises.filter(e => e.completed).length, 0)}/9 exercises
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
          {/* Pillar Selection */}
          <div className="p-4">
            <h3 className="font-semibold text-sm text-muted-foreground mb-3 px-1">EXERCISE PILLARS</h3>
            <div className="space-y-2">
              {pillars.map((pillar) => {
                const progress = calculateProgress(pillar);
                const isSelected = selectedPillar.id === pillar.id;
                
                return (
                  <motion.div
                    key={pillar.id}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedPillar(pillar)}
                    className={`p-3 rounded-xl cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-primary/10 border-2 border-primary' 
                        : 'bg-muted/50 border-2 border-transparent hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${pillar.gradientFrom} ${pillar.gradientTo} flex items-center justify-center text-white`}>
                        {pillar.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{pillar.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {pillar.exercises.filter(e => e.completed).length}/{pillar.exercises.length}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted mt-1.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full bg-gradient-to-r ${pillar.gradientFrom} ${pillar.gradientTo}`}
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
                  Exercises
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
                    src={selectedPillar.image} 
                    alt={selectedPillar.name}
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-r ${selectedPillar.gradientFrom} ${selectedPillar.gradientTo} opacity-60`} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white">
                      <h3 className="text-xl font-bold">{selectedPillar.name}</h3>
                      <p className="text-sm opacity-90">{selectedPillar.diseaseTarget}</p>
                    </div>
                  </div>
                </div>

                <ScrollArea className="h-[280px] pr-3">
                  <div className="space-y-3">
                    {selectedPillar.exercises.map((exercise) => (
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
                              onClick={(e) => {
                                e.stopPropagation();
                                startExercise(exercise);
                              }}
                              disabled={isRunning}
                              className={`bg-gradient-to-r ${selectedPillar.gradientFrom} ${selectedPillar.gradientTo} text-white border-0`}
                            >
                              <Play className="w-4 h-4 mr-1" />
                              Start
                            </Button>
                          )}
                        </div>

                        {/* Timer display when active */}
                        <AnimatePresence>
                          {activeExercise?.id === exercise.id && isRunning && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="mt-4 pt-4 border-t border-border"
                            >
                              <div className="text-center">
                                <Heart className="w-8 h-8 text-primary mx-auto animate-heartbeat" />
                                <p className="text-3xl font-bold text-primary mt-2">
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
                <div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200/50 dark:border-green-800/30 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <h4 className="font-semibold text-green-800 dark:text-green-300">Why {selectedPillar.name}?</h4>
                  </div>
                  <p className="text-sm text-green-700 dark:text-green-400">{selectedPillar.insight}</p>
                </div>

                <ScrollArea className="h-[280px] pr-3">
                  <div className="space-y-3">
                    {selectedPillar.benefits.map((benefit, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                      >
                        <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${selectedPillar.gradientFrom} ${selectedPillar.gradientTo} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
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
                <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30 border border-amber-200/50 dark:border-amber-800/30 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <h4 className="font-semibold text-amber-800 dark:text-amber-300">Productivity Tips</h4>
                  </div>
                  <p className="text-sm text-amber-700 dark:text-amber-400">Get the most out of your {selectedPillar.name.toLowerCase()} exercises</p>
                </div>

                <ScrollArea className="h-[280px] pr-3">
                  <div className="space-y-3">
                    {selectedPillar.tips.map((tip, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                      >
                        <Lightbulb className={`w-5 h-5 flex-shrink-0 text-amber-500`} />
                        <p className="text-sm text-foreground">{tip}</p>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Videos Tab */}
              <TabsContent value="videos" className="mt-0">
                <VideoTab trackerType="workout" />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default WorkoutTrackerFull;
