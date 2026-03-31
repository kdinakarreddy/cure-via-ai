import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Brain, Play, CheckCircle2, Timer, Heart,
  Lightbulb, Zap, Activity, Sparkles, Leaf, Moon, CloudSun, Video
} from 'lucide-react';
import { VideoTab } from './VideoTab';
import { motion, AnimatePresence } from 'framer-motion';

import meditationImg from '@/assets/meditation-mindfulness.jpg';

interface MeditationSession {
  id: string;
  name: string;
  category: 'focus' | 'calm' | 'sleep';
  duration: number;
  completed: boolean;
}

interface MeditationCategory {
  id: 'focus' | 'calm' | 'sleep';
  name: string;
  subtitle: string;
  insight: string;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
  benefits: string[];
  tips: string[];
  sessions: MeditationSession[];
}

const initialCategories: MeditationCategory[] = [
  {
    id: 'focus',
    name: 'Focus & Clarity',
    subtitle: 'Sharpen your mind',
    insight: 'Improves concentration, memory, and cognitive performance.',
    icon: <Brain className="w-6 h-6" />,
    gradientFrom: 'from-indigo-500',
    gradientTo: 'to-purple-500',
    benefits: [
      'Increases attention span and ability to concentrate for longer periods',
      'Enhances working memory and information retention',
      'Reduces mental fog and improves decision-making clarity',
      'Boosts creativity by calming the default mode network',
      'Strengthens neural pathways associated with learning'
    ],
    tips: [
      'Practice at the same time each day for habit formation',
      'Start with just 5 minutes and increase gradually',
      'Use a quiet, distraction-free environment',
      'Focus on a single point — breath, mantra, or candle flame',
      'Gently redirect wandering thoughts without judgment'
    ],
    sessions: [
      { id: 'm1', name: 'Breath Awareness Focus', category: 'focus', duration: 300, completed: false },
      { id: 'm2', name: 'Body Scan Concentration', category: 'focus', duration: 420, completed: false },
      { id: 'm3', name: 'Visualization Meditation', category: 'focus', duration: 600, completed: false },
    ]
  },
  {
    id: 'calm',
    name: 'Calm & Relaxation',
    subtitle: 'Release stress naturally',
    insight: 'Activates parasympathetic nervous system for deep relaxation.',
    icon: <Leaf className="w-6 h-6" />,
    gradientFrom: 'from-emerald-500',
    gradientTo: 'to-teal-500',
    benefits: [
      'Lowers cortisol levels reducing chronic stress damage',
      'Decreases blood pressure and heart rate naturally',
      'Reduces symptoms of anxiety and panic disorders',
      'Improves emotional regulation and resilience',
      'Enhances immune function through stress reduction'
    ],
    tips: [
      'Find a comfortable seated or lying position',
      'Use soft background sounds like rain or nature',
      'Practice progressive muscle relaxation first',
      'Let go of the need to "do it perfectly"',
      'Try guided meditations if silence feels uncomfortable'
    ],
    sessions: [
      { id: 'm4', name: 'Progressive Muscle Relaxation', category: 'calm', duration: 480, completed: false },
      { id: 'm5', name: 'Loving-Kindness Meditation', category: 'calm', duration: 600, completed: false },
      { id: 'm6', name: 'Nature Sound Mindfulness', category: 'calm', duration: 300, completed: false },
    ]
  },
  {
    id: 'sleep',
    name: 'Sleep & Recovery',
    subtitle: 'Prepare for restful sleep',
    insight: 'Calms the mind and body to promote deep, restorative sleep.',
    icon: <Moon className="w-6 h-6" />,
    gradientFrom: 'from-violet-500',
    gradientTo: 'to-indigo-600',
    benefits: [
      'Reduces insomnia by quieting racing thoughts',
      'Increases melatonin production for natural sleep onset',
      'Improves overall sleep quality and duration',
      'Promotes muscle recovery and physical healing during rest',
      'Reduces nighttime anxiety and restlessness'
    ],
    tips: [
      'Practice 20–30 minutes before your desired bedtime',
      'Dim lights and avoid screens before starting',
      'Use a yoga nidra or body scan technique',
      'Keep your room cool and comfortable',
      'Pair with herbal tea like chamomile for enhanced effect'
    ],
    sessions: [
      { id: 'm7', name: 'Yoga Nidra (Sleep Yoga)', category: 'sleep', duration: 900, completed: false },
      { id: 'm8', name: 'Guided Sleep Body Scan', category: 'sleep', duration: 600, completed: false },
      { id: 'm9', name: 'Deep Breathing for Sleep', category: 'sleep', duration: 420, completed: false },
    ]
  }
];

const TOTAL_SESSIONS = 9;

interface MeditationTrackerFullProps {
  onProgressUpdate?: (completedCount: number) => void;
}

const MeditationTrackerFull = ({ onProgressUpdate }: MeditationTrackerFullProps) => {
  const [categories, setCategories] = useState<MeditationCategory[]>(initialCategories);
  const [selectedCategory, setSelectedCategory] = useState<MeditationCategory>(categories[0]);
  const [activeSession, setActiveSession] = useState<MeditationSession | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const totalCompleted = categories.reduce(
      (acc, c) => acc + c.sessions.filter(s => s.completed).length, 0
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

  const calculateProgress = (cat: MeditationCategory) => {
    const completed = cat.sessions.filter(s => s.completed).length;
    return (completed / cat.sessions.length) * 100;
  };

  const startSession = (session: MeditationSession) => {
    if (intervalId) clearInterval(intervalId);
    setActiveSession(session);
    setTimeRemaining(session.duration);
    setIsRunning(true);

    const id = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(id);
          completeSession(session);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    setIntervalId(id);
  };

  const completeSession = (session: MeditationSession) => {
    setCategories(prev => {
      const updated = prev.map(cat => ({
        ...cat,
        sessions: cat.sessions.map(s =>
          s.id === session.id ? { ...s, completed: true } : s
        )
      }));
      const updatedSelected = updated.find(c => c.id === selectedCategory.id);
      if (updatedSelected) setSelectedCategory(updatedSelected);
      return updated;
    });
    setIsRunning(false);
    setActiveSession(null);
  };

  const getTotalProgress = () => {
    const total = categories.reduce((acc, c) => acc + c.sessions.length, 0);
    const completed = categories.reduce((acc, c) => acc + c.sessions.filter(s => s.completed).length, 0);
    return total > 0 ? (completed / total) * 100 : 0;
  };

  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader className="pb-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white relative overflow-hidden">
        {/* Animated floating particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full bg-white/20"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0.1, 0.4, 0.1],
                scale: [1, 1.3, 1],
              }}
              transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: i * 0.3 }}
            />
          ))}
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Brain className="w-6 h-6" />
              </motion.div>
            </div>
            <div>
              <CardTitle className="text-xl">Meditation Tracker</CardTitle>
              <p className="text-white/80 text-sm">Find your inner peace</p>
            </div>
          </div>
          <Badge className="bg-white/20 text-white border-0 text-sm">
            {Math.round(getTotalProgress())}% Complete
          </Badge>
        </div>

        <div className="relative z-10 mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-white/80">Today's Sessions</span>
            <span className="font-medium">
              {categories.reduce((acc, c) => acc + c.sessions.filter(s => s.completed).length, 0)}/{TOTAL_SESSIONS} sessions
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
            <h3 className="font-semibold text-sm text-muted-foreground mb-3 px-1">GUIDED SESSIONS</h3>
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
                            {cat.sessions.filter(s => s.completed).length}/{cat.sessions.length}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{cat.subtitle}</p>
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
            <Tabs defaultValue="sessions" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-4">
                <TabsTrigger value="sessions" className="text-xs sm:text-sm">
                  <Activity className="w-4 h-4 mr-1.5" />
                  Sessions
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

              {/* Sessions Tab */}
              <TabsContent value="sessions" className="mt-0">
                <div className="relative mb-4 h-32 rounded-xl overflow-hidden">
                  <img
                    src={meditationImg}
                    alt={selectedCategory.name}
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-r ${selectedCategory.gradientFrom} ${selectedCategory.gradientTo} opacity-50`} />
                  {/* Animated breathing circle overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      className="absolute w-20 h-20 rounded-full border-2 border-white/30"
                      animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.1, 0.3] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <motion.div
                      className="absolute w-14 h-14 rounded-full border-2 border-white/40"
                      animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.15, 0.4] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                    />
                    <div className="text-center text-white z-10">
                      <h3 className="text-xl font-bold">{selectedCategory.name}</h3>
                      <p className="text-sm opacity-90">{selectedCategory.subtitle}</p>
                    </div>
                  </div>
                </div>

                <ScrollArea className="h-[280px] pr-3">
                  <div className="space-y-3">
                    {selectedCategory.sessions.map((session) => (
                      <motion.div
                        key={session.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-xl border transition-all ${
                          session.completed
                            ? 'bg-green-500/10 border-green-500/30'
                            : 'bg-card hover:bg-accent/30 border-border'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {session.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-muted-foreground flex-shrink-0" />
                            )}
                            <div>
                              <p className={`font-medium text-sm ${session.completed ? 'line-through text-muted-foreground' : ''}`}>
                                {session.name}
                              </p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <Timer className="w-3 h-3" />
                                {formatTime(session.duration)}
                              </p>
                            </div>
                          </div>
                          {!session.completed && (
                            <Button
                              size="sm"
                              onClick={(e) => { e.stopPropagation(); startSession(session); }}
                              disabled={isRunning}
                              className={`bg-gradient-to-r ${selectedCategory.gradientFrom} ${selectedCategory.gradientTo} text-white border-0`}
                            >
                              <Play className="w-4 h-4 mr-1" />
                              Start
                            </Button>
                          )}
                        </div>

                        <AnimatePresence>
                          {activeSession?.id === session.id && isRunning && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="mt-4 pt-4 border-t border-border"
                            >
                              <div className="text-center">
                                <motion.div
                                  animate={{ scale: [1, 1.15, 1] }}
                                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                                >
                                  <Heart className="w-8 h-8 text-indigo-500 mx-auto" />
                                </motion.div>
                                <p className="text-sm text-muted-foreground mt-1">Breathe in... Breathe out...</p>
                                <p className="text-3xl font-bold text-indigo-500 mt-2">
                                  {formatTime(timeRemaining)}
                                </p>
                                <p className="text-sm text-muted-foreground">remaining</p>
                                <Progress
                                  value={((session.duration - timeRemaining) / session.duration) * 100}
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
                <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 border border-indigo-200/50 dark:border-indigo-800/30 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <h4 className="font-semibold text-indigo-800 dark:text-indigo-300">Why {selectedCategory.name}?</h4>
                  </div>
                  <p className="text-sm text-indigo-700 dark:text-indigo-400">{selectedCategory.insight}</p>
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
                <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/30 dark:to-violet-950/30 border border-purple-200/50 dark:border-purple-800/30 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <h4 className="font-semibold text-purple-800 dark:text-purple-300">Mindfulness Tips</h4>
                  </div>
                  <p className="text-sm text-purple-700 dark:text-purple-400">Get the most from your {selectedCategory.name.toLowerCase()} practice</p>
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
                        <Lightbulb className="w-5 h-5 flex-shrink-0 text-purple-500" />
                        <p className="text-sm text-foreground">{tip}</p>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Videos Tab */}
              <TabsContent value="videos" className="mt-0">
                <VideoTab trackerType="meditation" />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MeditationTrackerFull;
