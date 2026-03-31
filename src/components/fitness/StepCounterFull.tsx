import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { 
  Footprints, Plus, Minus, Target, Heart, Zap, Lightbulb, 
  TrendingUp, Flame, Brain, Activity, Sparkles, RotateCcw, Video
} from 'lucide-react';
import { VideoTab } from './VideoTab';
import { motion, AnimatePresence } from 'framer-motion';

import stepWalkingImg from '@/assets/step-counter-walking.jpg';

interface StepCounterFullProps {
  onStepsUpdate?: (steps: number) => void;
}

const DAILY_GOAL = 10000;

const benefits = [
  {
    icon: <Heart className="w-5 h-5" />,
    title: 'Heart Health',
    description: 'Walking 10,000 steps daily reduces heart disease risk by up to 50%'
  },
  {
    icon: <Flame className="w-5 h-5" />,
    title: 'Calorie Burn',
    description: 'Burns approximately 300-500 calories per 10,000 steps'
  },
  {
    icon: <Brain className="w-5 h-5" />,
    title: 'Mental Clarity',
    description: 'Improves mood, reduces anxiety, and boosts cognitive function'
  },
  {
    icon: <Activity className="w-5 h-5" />,
    title: 'Blood Sugar Control',
    description: 'Helps regulate blood glucose levels, especially after meals'
  },
  {
    icon: <TrendingUp className="w-5 h-5" />,
    title: 'Weight Management',
    description: 'Consistent walking helps maintain healthy body weight'
  },
  {
    icon: <Sparkles className="w-5 h-5" />,
    title: 'Better Sleep',
    description: 'Regular walking improves sleep quality and duration'
  }
];

const proTips = [
  {
    category: 'Getting Started',
    tips: [
      'Start with 2,000-3,000 steps and gradually increase',
      'Walk for 10 minutes after each meal for better digestion',
      'Take the stairs instead of elevator whenever possible',
      'Park farther away from entrances to add extra steps'
    ]
  },
  {
    category: 'Stay Motivated',
    tips: [
      'Set hourly reminders to take short walking breaks',
      'Find a walking buddy or join a walking group',
      'Listen to podcasts or audiobooks while walking',
      'Track your progress weekly to see improvements'
    ]
  },
  {
    category: 'Maximize Benefits',
    tips: [
      'Maintain good posture - head up, shoulders back',
      'Walk at a brisk pace (3-4 mph) for cardiovascular benefits',
      'Stay hydrated - drink water before and after walks',
      'Wear comfortable, supportive footwear'
    ]
  }
];

const StepCounterFull = ({ onStepsUpdate }: StepCounterFullProps) => {
  const [steps, setSteps] = useState(0);
  const [customInput, setCustomInput] = useState('');

  useEffect(() => {
    onStepsUpdate?.(steps);
  }, [steps, onStepsUpdate]);

  const progressPercentage = Math.min((steps / DAILY_GOAL) * 100, 100);
  const caloriesBurned = Math.round(steps * 0.04);
  const distanceKm = (steps * 0.0008).toFixed(2);
  const goalReached = steps >= DAILY_GOAL;

  const addSteps = (amount: number) => {
    setSteps(prev => Math.max(0, prev + amount));
  };

  const handleCustomAdd = () => {
    const value = parseInt(customInput);
    if (!isNaN(value) && value > 0) {
      addSteps(value);
      setCustomInput('');
    }
  };

  const resetSteps = () => {
    setSteps(0);
  };

  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader className="pb-4 bg-gradient-to-r from-teal-500 to-emerald-600 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Footprints className="w-6 h-6" />
            </div>
            <div>
              <CardTitle className="text-xl">Step Counter</CardTitle>
              <p className="text-white/80 text-sm">Track your daily movement</p>
            </div>
          </div>
          <Badge className={`border-0 text-sm ${goalReached ? 'bg-yellow-400 text-yellow-900' : 'bg-white/20 text-white'}`}>
            {goalReached ? '🎉 Goal Reached!' : `${Math.round(progressPercentage)}%`}
          </Badge>
        </div>
        
        {/* Progress Section */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-white/80">Daily Goal</span>
            <span className="font-medium">{steps.toLocaleString()} / {DAILY_GOAL.toLocaleString()} steps</span>
          </div>
          <div className="h-3 rounded-full bg-white/20 overflow-hidden">
            <motion.div 
              className="h-full bg-white rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-white/10 rounded-lg p-2 text-center">
            <p className="text-lg font-bold">{caloriesBurned}</p>
            <p className="text-xs text-white/70">Calories</p>
          </div>
          <div className="bg-white/10 rounded-lg p-2 text-center">
            <p className="text-lg font-bold">{distanceKm}</p>
            <p className="text-xs text-white/70">km</p>
          </div>
          <div className="bg-white/10 rounded-lg p-2 text-center">
            <p className="text-lg font-bold">{Math.round(steps / 100)}</p>
            <p className="text-xs text-white/70">Minutes</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Tabs defaultValue="tracker" className="w-full">
          <div className="px-4 pt-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="tracker" className="text-xs sm:text-sm">
                <Footprints className="w-4 h-4 mr-1.5" />
                Tracker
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
          </div>

          {/* Tracker Tab */}
          <TabsContent value="tracker" className="mt-0 p-4">
            {/* Walking Graphic */}
            <div className="relative mb-6 h-40 rounded-xl overflow-hidden">
              <img 
                src={stepWalkingImg} 
                alt="Walking"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-teal-500/60 to-emerald-600/60" />
              
              {/* Animated Walking Person */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ x: [-20, 20, -20] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="relative"
                >
                  <div className="text-center text-white">
                    <motion.div
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    >
                      <Footprints className="w-16 h-16 mx-auto" />
                    </motion.div>
                    <p className="text-2xl font-bold mt-2">{steps.toLocaleString()}</p>
                    <p className="text-sm opacity-90">steps today</p>
                  </div>
                </motion.div>
              </div>

              {/* Animated Step Footprints */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                {[0, 1, 2, 3, 4].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: [0, 1, 0], y: [10, 0, -10] }}
                    transition={{ 
                      duration: 1.5, 
                      repeat: Infinity, 
                      delay: i * 0.3,
                      ease: "easeOut"
                    }}
                  >
                    <Footprints className="w-4 h-4 text-white/60" />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Quick Add Buttons */}
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {[100, 500, 1000, 2000].map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    onClick={() => addSteps(amount)}
                    className="h-12 font-semibold hover:bg-teal-50 dark:hover:bg-teal-950/30 hover:border-teal-500"
                  >
                    +{amount >= 1000 ? `${amount/1000}k` : amount}
                  </Button>
                ))}
              </div>

              {/* Custom Input */}
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Enter custom steps..."
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleCustomAdd()}
                  className="flex-1"
                />
                <Button 
                  onClick={handleCustomAdd}
                  className="bg-gradient-to-r from-teal-500 to-emerald-600 text-white"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>

              {/* Adjust & Reset */}
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => addSteps(-100)}
                  disabled={steps === 0}
                  className="flex-1"
                >
                  <Minus className="w-4 h-4 mr-1" />
                  -100
                </Button>
                <Button 
                  variant="outline" 
                  onClick={resetSteps}
                  disabled={steps === 0}
                  className="flex-1 text-destructive hover:bg-destructive/10"
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Reset
                </Button>
              </div>
            </div>

            {/* Goal Progress Message */}
            <AnimatePresence>
              {goalReached && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-4 p-4 rounded-xl bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 border border-yellow-300 dark:border-yellow-700 text-center"
                >
                  <Sparkles className="w-8 h-8 mx-auto text-yellow-600 dark:text-yellow-400 mb-2" />
                  <p className="font-bold text-yellow-800 dark:text-yellow-300">Congratulations!</p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400">You've reached your daily goal!</p>
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* Benefits Tab */}
          <TabsContent value="benefits" className="mt-0 p-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-950/30 dark:to-emerald-950/30 border border-teal-200/50 dark:border-teal-800/30 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h4 className="font-semibold text-teal-800 dark:text-teal-300">Why Walking Matters</h4>
              </div>
              <p className="text-sm text-teal-700 dark:text-teal-400">
                Walking is one of the simplest yet most effective forms of exercise, suitable for everyone regardless of age or fitness level.
              </p>
            </div>

            <ScrollArea className="h-[300px] pr-2">
              <div className="grid gap-3">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white flex-shrink-0">
                      {benefit.icon}
                    </div>
                    <div>
                      <h5 className="font-medium text-sm">{benefit.title}</h5>
                      <p className="text-xs text-muted-foreground mt-0.5">{benefit.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Pro Tips Tab */}
          <TabsContent value="tips" className="mt-0 p-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200/50 dark:border-amber-800/30 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h4 className="font-semibold text-amber-800 dark:text-amber-300">Walk Smarter, Not Harder</h4>
              </div>
              <p className="text-sm text-amber-700 dark:text-amber-400">
                Small changes in your daily routine can add up to thousands of extra steps each day.
              </p>
            </div>

            <ScrollArea className="h-[300px] pr-2">
              <div className="space-y-4">
                {proTips.map((category, catIndex) => (
                  <motion.div
                    key={catIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: catIndex * 0.15 }}
                  >
                    <h5 className="font-semibold text-sm text-muted-foreground mb-2 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      {category.category}
                    </h5>
                    <div className="space-y-2 ml-6">
                      {category.tips.map((tip, tipIndex) => (
                        <div 
                          key={tipIndex}
                          className="flex items-start gap-2 text-sm"
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-2 flex-shrink-0" />
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Videos Tab */}
          <TabsContent value="videos" className="mt-0 p-4">
            <VideoTab trackerType="steps" />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default StepCounterFull;
