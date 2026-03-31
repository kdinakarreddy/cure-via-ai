import { useState } from 'react';
import { Play, Dumbbell, Sun, Brain, Footprints, Droplets } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';

interface Video {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
}

const EXERCISE_VIDEOS: Record<string, Video[]> = {
  workout: [
    { id: 'xUF3kTC4oes', title: 'The Best 6 Exercises You MUST Do', channel: 'Jeremy Ethier', thumbnail: '' },
    { id: '9tvLB9sf_ic', title: '20 Min HIIT Cardio - No Equipment', channel: 'Chloe Ting', thumbnail: '' },
    { id: 'qr8g-SBHef4', title: '20 Min Full Body Dumbbell Workout', channel: 'Chloe Ting', thumbnail: '' },
    { id: '_FaOpSVwCV4', title: '25 Min Cardio HIIT - No Repeats', channel: 'JEFIT', thumbnail: '' },
    { id: 'xRXhpMsLaXo', title: 'Do This Everyday for 6 Pack Abs', channel: 'Blogilates', thumbnail: '' },
    { id: 't-RrjHcG3rA', title: '60 Min Full Body Strength & Cardio', channel: 'Heather Robertson', thumbnail: '' },
  ],
  steps: [
    { id: '83Sjdx3LRjk', title: '10000 Steps Walk At Home - Burn 1000 Cal', channel: 'Grow with Jo', thumbnail: '' },
    { id: 'wi3OXsTgcbk', title: '1 Hour Walking Workout for Weight Loss', channel: 'Burpee Girl', thumbnail: '' },
    { id: 'B3fbba8yzFQ', title: '35 Min Power Walk - Full Body Burn', channel: 'Burpee Girl', thumbnail: '' },
    { id: 'WahvmixgWa4', title: '1 Hour 10K Steps Walk At Home', channel: 'Ingrid Kick', thumbnail: '' },
  ],
  sunlight: [
    { id: 'ysCZHgEzEs4', title: '5 Min Morning Sunlight Improves Mood & Sleep', channel: 'Andrew Huberman', thumbnail: '' },
    { id: 'pKtUgvp2wxY', title: 'How & When to Get Daily Sunlight', channel: 'Huberman Lab Clips', thumbnail: '' },
    { id: 'dyx-JfFCvDc', title: 'Morning Sunlight Can Improve Your Sleep', channel: 'CBS News', thumbnail: '' },
  ],
  meditation: [
    { id: 'liwbUMPVKoI', title: 'Calm Overthinking & Anxiety Meditation', channel: 'Mindful Movement', thumbnail: '' },
    { id: 'LoH78jH7Ldw', title: '20 Min Guided Relaxation - Louise Hay', channel: 'Hay House', thumbnail: '' },
    { id: 'dmprAiDCtVw', title: 'Inner Refuge of Calm - Tara Brach', channel: 'Tara Brach', thumbnail: '' },
    { id: 'u1t7PY0uoyQ', title: 'Relaxing Back Into Full Presence', channel: 'Tara Brach', thumbnail: '' },
  ],
  water: [
    { id: 'lwOPaNMTGh8', title: 'How to Properly Hydrate & How Much Water', channel: 'Huberman Lab', thumbnail: '' },
    { id: '37-U0nSMeFM', title: 'How Much Water Should We Drink a Day?', channel: 'Medscape', thumbnail: '' },
    { id: '4ITVWa-r4Jo', title: 'Water Myths Exposed - Kidney Health', channel: 'Dr. Sean Hashmi', thumbnail: '' },
  ],
};

const CATEGORY_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  workout: { label: 'Workout', icon: <Dumbbell className="w-4 h-4" />, color: 'text-red-500' },
  steps: { label: 'Walking', icon: <Footprints className="w-4 h-4" />, color: 'text-teal-500' },
  sunlight: { label: 'Sunlight', icon: <Sun className="w-4 h-4" />, color: 'text-orange-500' },
  meditation: { label: 'Meditation', icon: <Brain className="w-4 h-4" />, color: 'text-purple-500' },
  water: { label: 'Hydration', icon: <Droplets className="w-4 h-4" />, color: 'text-blue-500' },
};

function YouTubeThumbnail({ videoId }: { videoId: string }) {
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
}

interface FitnessVideosProps {
  enabledTrackers?: string[];
}

export function FitnessVideos({ enabledTrackers }: FitnessVideosProps) {
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);

  const categories = enabledTrackers && enabledTrackers.length > 0
    ? Object.keys(EXERCISE_VIDEOS).filter(k => enabledTrackers.includes(k))
    : Object.keys(EXERCISE_VIDEOS);

  if (categories.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Play className="w-5 h-5 text-primary" />
        <h3 className="text-xl font-bold">Exercise Videos</h3>
      </div>

      <Tabs defaultValue={categories[0]} className="w-full">
        <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {categories.map(cat => (
            <TabsTrigger key={cat} value={cat} className="flex items-center gap-1.5 text-xs px-3 py-1.5">
              <span className={CATEGORY_META[cat]?.color}>{CATEGORY_META[cat]?.icon}</span>
              {CATEGORY_META[cat]?.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map(cat => (
          <TabsContent key={cat} value={cat} className="mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {EXERCISE_VIDEOS[cat].map(video => (
                <Card
                  key={video.id}
                  className="overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setPlayingVideo(playingVideo === video.id ? null : video.id)}
                >
                  {playingVideo === video.id ? (
                    <div className="aspect-video">
                      <iframe
                        src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
                        title={video.title}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="relative aspect-video bg-muted">
                      <img
                        src={`https://img.youtube.com/vi/${video.id}/mqdefault.jpg`}
                        alt={video.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center">
                          <Play className="w-7 h-7 text-primary-foreground fill-primary-foreground ml-1" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-sm font-medium line-clamp-2 leading-snug">{video.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{video.channel}</p>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
