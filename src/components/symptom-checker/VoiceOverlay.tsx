import { useEffect } from 'react';
import { Mic, MicOff, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { DitheringShader } from '@/components/ui/dithering-shader';
import { useSpeechToText } from '@/hooks/useVoice';

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

interface VoiceOverlayProps {
  open: boolean;
  onClose: () => void;
  onSend: (text: string) => void;
  isLoading: boolean;
  lastResponse: string | null;
  isSpeaking: boolean;
}

export function VoiceOverlay({ open, onClose, onSend, isLoading, lastResponse, isSpeaking }: VoiceOverlayProps) {
  const stt = useSpeechToText({
    onFinalTranscript: (text) => {
      onSend(text);
    }
  });

  const voiceState: VoiceState = stt.isListening ? 'listening'
    : isLoading ? 'processing'
    : isSpeaking ? 'speaking'
    : 'idle';

  const stateLabel = {
    idle: 'Tap to speak',
    listening: 'Listening...',
    processing: 'Analyzing your symptoms...',
    speaking: 'Speaking...',
  }[voiceState];

  const handleMicTap = () => {
    if (stt.isListening) {
      stt.stopListening();
    } else if (!isLoading && !isSpeaking) {
      stt.startListening();
    }
  };

  // Auto-start listening when overlay opens
  useEffect(() => {
    if (open && stt.isSupported && !stt.isListening && !isLoading && !isSpeaking) {
      const timer = setTimeout(() => stt.startListening(), 400);
      return () => clearTimeout(timer);
    }
  }, [open]);

  // Stop listening on close
  useEffect(() => {
    if (!open && stt.isListening) {
      stt.stopListening();
    }
  }, [open]);

  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-md flex flex-col items-center justify-center"
    >
      {/* Close button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4"
        onClick={onClose}
      >
        <X className="w-5 h-5" />
      </Button>

      {/* Voice UI */}
      <div className="flex flex-col items-center gap-6 px-4 max-w-lg w-full">
        {/* Sphere / Mic area */}
        <div className="relative w-40 h-40 flex items-center justify-center">
          {/* Dithering Sphere animation - visible when speaking */}
          <AnimatePresence>
            {voiceState === 'speaking' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute inset-0 rounded-full overflow-hidden"
              >
                <DitheringShader
                  width={320}
                  height={320}
                  shape="sphere"
                  type="8x8"
                  colorBack="#000000"
                  colorFront="#22d3ee"
                  pxSize={3}
                  speed={1.5}
                  className="w-full h-full"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pulsing rings for listening */}
          <AnimatePresence>
            {voiceState === 'listening' && (
              <>
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-full border-2 border-primary/30"
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: 1.4 + i * 0.25, opacity: 0 }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4, ease: 'easeOut' }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>

          {/* Mic Button - shown when NOT speaking */}
          {voiceState !== 'speaking' && (
            <motion.button
              onClick={handleMicTap}
              disabled={isLoading}
              className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center transition-all shadow-lg focus:outline-none ${
                voiceState === 'listening'
                  ? 'bg-destructive text-destructive-foreground'
                  : voiceState === 'processing'
                  ? 'bg-muted text-muted-foreground cursor-wait'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }`}
              whileTap={{ scale: 0.92 }}
            >
              {voiceState === 'listening' ? (
                <MicOff className="w-10 h-10" />
              ) : voiceState === 'processing' ? (
                <div className="w-10 h-10 border-[3px] border-muted-foreground/30 border-t-foreground rounded-full animate-spin" />
              ) : (
                <Mic className="w-10 h-10" />
              )}
            </motion.button>
          )}

          {/* Mic overlay on sphere when speaking (tap to stop) */}
          {voiceState === 'speaking' && (
            <motion.button
              onClick={handleMicTap}
              className="absolute z-10 w-12 h-12 rounded-full bg-background/60 backdrop-blur-sm flex items-center justify-center border border-border/50 hover:bg-background/80 transition-colors"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              title="Tap to interrupt"
            >
              <Mic className="w-5 h-5 text-foreground" />
            </motion.button>
          )}
        </div>

        {/* State label */}
        <motion.p
          key={voiceState}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-medium text-muted-foreground"
        >
          {stateLabel}
        </motion.p>

        {/* Live transcript while listening */}
        <AnimatePresence>
          {stt.isListening && stt.transcript && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <p className="text-lg text-foreground italic">"{stt.transcript}"</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* AI response while speaking/after response */}
        <AnimatePresence mode="wait">
          {lastResponse && (voiceState === 'speaking' || voiceState === 'idle') && !stt.isListening && (
            <motion.div
              key={lastResponse.slice(0, 20)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full bg-card/80 backdrop-blur-sm border rounded-2xl px-5 py-4 shadow-md max-h-48 overflow-y-auto"
            >
              <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{lastResponse}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Disclaimer */}
      <p className="absolute bottom-4 text-xs text-muted-foreground text-center px-4">
        Tap mic to speak • AI will respond with voice
      </p>
    </motion.div>
  );
}
