import { useRef, useCallback, useEffect, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  ArrowUpIcon,
  Lightbulb,
  Heart,
  Thermometer,
  Brain,
  Bone,
  Eye,
  Stethoscope,
  Pill,
  BedDouble,
  Frown,
  Mic,
  MicOff,
} from "lucide-react";

const SYMPTOM_SUGGESTIONS = [
  { icon: <Thermometer className="w-4 h-4" />, label: "Headache & dizziness", message: "I have a headache and feel dizzy" },
  { icon: <Stethoscope className="w-4 h-4" />, label: "Persistent cough", message: "I've been coughing for 3 days" },
  { icon: <Pill className="w-4 h-4" />, label: "Stomach pain", message: "I have stomach pain after eating" },
  { icon: <BedDouble className="w-4 h-4" />, label: "Fatigue & tiredness", message: "I feel very tired lately" },
  { icon: <Frown className="w-4 h-4" />, label: "Sore throat & fever", message: "I have a sore throat and fever" },
  { icon: <Bone className="w-4 h-4" />, label: "Back pain", message: "My back hurts when I sit" },
  { icon: <Eye className="w-4 h-4" />, label: "Sleep issues", message: "I have trouble sleeping at night" },
  { icon: <Brain className="w-4 h-4" />, label: "Anxiety & stress", message: "I feel anxious and stressed" },
];

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  isListening?: boolean;
  onToggleMic?: () => void;
  micSupported?: boolean;
}

function useAutoResizeTextarea({ minHeight, maxHeight }: { minHeight: number; maxHeight?: number }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(
    (reset?: boolean) => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      if (reset) { textarea.style.height = `${minHeight}px`; return; }
      textarea.style.height = `${minHeight}px`;
      const newHeight = Math.max(minHeight, Math.min(textarea.scrollHeight, maxHeight ?? Infinity));
      textarea.style.height = `${newHeight}px`;
    },
    [minHeight, maxHeight]
  );

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) textarea.style.height = `${minHeight}px`;
  }, [minHeight]);

  return { textareaRef, adjustHeight };
}

export function ChatInput({ value, onChange, onSend, isLoading, isListening, onToggleMic, micSupported }: ChatInputProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({ minHeight: 44, maxHeight: 180 });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) {
        onSend();
        adjustHeight(true);
      }
    }
  };

  const handleSuggestionClick = (message: string) => {
    onChange(message);
    adjustHeight(true);
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="rounded-xl border border-primary/30 bg-transparent backdrop-blur-sm overflow-hidden shadow-[0_0_15px_-3px_hsl(var(--primary)/0.25)]">
        <div className="relative">
          <Textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => { onChange(e.target.value); adjustHeight(); }}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder="Describe your symptoms..."
            className={cn(
              "w-full px-4 py-3",
              "resize-none",
              "bg-transparent",
              "border-none",
              "text-foreground text-sm",
              "focus:outline-none",
              "focus-visible:ring-0 focus-visible:ring-offset-0",
              "placeholder:text-muted-foreground placeholder:text-sm",
              "min-h-[52px]"
            )}
            style={{ overflow: "hidden" }}
          />
        </div>
        <div className="flex items-center justify-between px-3 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSuggestions(prev => !prev)}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Try a suggestion
            </button>
          </div>
          <div className="flex items-center gap-2">
            {micSupported && onToggleMic && (
              <button
                type="button"
                onClick={onToggleMic}
                className={cn(
                  "p-2 rounded-lg text-sm transition-all border",
                  isListening
                    ? "bg-destructive text-destructive-foreground border-destructive animate-pulse"
                    : "text-muted-foreground border-border bg-muted/50 hover:bg-accent hover:text-foreground"
                )}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span className="sr-only">{isListening ? 'Stop recording' : 'Start recording'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => { if (value.trim() && !isLoading) { onSend(); adjustHeight(true); } }}
              disabled={isLoading || !value.trim()}
              className={cn(
                "p-2 rounded-lg text-sm transition-all border",
                value.trim() && !isLoading
                  ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                  : "text-muted-foreground border-border bg-muted/50 cursor-not-allowed"
              )}
            >
              {isLoading ? (
                <Heart className="w-4 h-4 text-destructive fill-destructive animate-heartbeat" />
              ) : (
                <ArrowUpIcon className="w-4 h-4" />
              )}
              <span className="sr-only">Send</span>
            </button>
          </div>
        </div>
      </div>

      {showSuggestions && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-2 animate-fade-in">
          {SYMPTOM_SUGGESTIONS.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => { handleSuggestionClick(s.message); setShowSuggestions(false); }}
              className="flex items-center gap-2 px-3 py-1.5 bg-card/20 hover:bg-accent/30 rounded-full border border-border/30 text-muted-foreground hover:text-foreground transition-colors text-xs"
            >
              {s.icon}
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center mt-2">
        * This tool provides general guidance only. Consult healthcare professionals for serious concerns.
      </p>
    </div>
  );
}