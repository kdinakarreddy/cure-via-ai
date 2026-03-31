import { useState } from 'react';
import { Play } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Video {
  id: string;
  title: string;
  channel: string;
}

const TRACKER_VIDEOS: Record<string, Video[]> = {
  workout: [
    { id: 'xUF3kTC4oes', title: 'The Best 6 Exercises You MUST Do', channel: 'Jeremy Ethier' },
    { id: '9tvLB9sf_ic', title: '20 Min HIIT Cardio - No Equipment', channel: 'Chloe Ting' },
    { id: 'qr8g-SBHef4', title: '20 Min Full Body Dumbbell Workout', channel: 'Chloe Ting' },
    { id: '_FaOpSVwCV4', title: '25 Min Cardio HIIT - No Repeats', channel: 'JEFIT' },
  ],
  steps: [
    { id: '83Sjdx3LRjk', title: '10000 Steps Walk At Home', channel: 'Grow with Jo' },
    { id: 'wi3OXsTgcbk', title: '1 Hour Walking Workout', channel: 'Burpee Girl' },
    { id: 'B3fbba8yzFQ', title: '35 Min Power Walk - Full Body', channel: 'Burpee Girl' },
    { id: 'WahvmixgWa4', title: '1 Hour 10K Steps At Home', channel: 'Ingrid Kick' },
  ],
  sunlight: [
    { id: 'ysCZHgEzEs4', title: '5 Min Morning Sunlight Improves Mood', channel: 'Andrew Huberman' },
    { id: 'pKtUgvp2wxY', title: 'How & When to Get Daily Sunlight', channel: 'Huberman Lab Clips' },
    { id: 'dyx-JfFCvDc', title: 'Morning Sunlight Can Improve Sleep', channel: 'CBS News' },
  ],
  meditation: [
    { id: 'liwbUMPVKoI', title: 'Calm Overthinking & Anxiety', channel: 'Mindful Movement' },
    { id: 'LoH78jH7Ldw', title: '20 Min Guided Relaxation', channel: 'Hay House' },
    { id: 'dmprAiDCtVw', title: 'Inner Refuge of Calm', channel: 'Tara Brach' },
    { id: 'u1t7PY0uoyQ', title: 'Relaxing Back Into Full Presence', channel: 'Tara Brach' },
  ],
};

interface VideoTabProps {
  trackerType: 'workout' | 'steps' | 'sunlight' | 'meditation';
}

export const VideoTab = ({ trackerType }: VideoTabProps) => {
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const videos = TRACKER_VIDEOS[trackerType] || [];

  return (
    <ScrollArea className="h-[340px] pr-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {videos.map((video) => (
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
                  <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center">
                    <Play className="w-6 h-6 text-primary-foreground fill-primary-foreground ml-0.5" />
                  </div>
                </div>
              </div>
            )}
            <div className="p-2.5">
              <p className="text-xs font-medium line-clamp-2 leading-snug">{video.title}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{video.channel}</p>
            </div>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
};
