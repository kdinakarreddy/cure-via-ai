import { useState, useRef, useEffect, useCallback, lazy, Suspense } from 'react';
import { ArrowLeft, Save, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { CompactLoader } from '@/components/loading/CompactLoader';
import { ChatInput } from '@/components/symptom-checker/ChatInput';
import { VoiceOverlay } from '@/components/symptom-checker/VoiceOverlay';
import { HospitalSuggestions } from '@/components/symptom-checker/HospitalSuggestions';
import { ChatHistorySidebar } from '@/components/symptom-checker/ChatHistorySidebar';
import { useTextToSpeech } from '@/hooks/useVoice';
import logo from '@/assets/logo-icon.png';

const DottedSurface = lazy(() => import('@/components/ui/dotted-surface').then(m => ({ default: m.DottedSurface })));

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SymptomChecker = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isSavingAnalysis, setIsSavingAnalysis] = useState(false);
  const [analysisSaved, setAnalysisSaved] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [lastAssistantMsg, setLastAssistantMsg] = useState<string | null>(null);
  const [refreshSidebar, setRefreshSidebar] = useState(0);
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const tts = useTextToSpeech();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => { scrollToBottom(); }, [messages]);

  // Check auth
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({ title: 'Authentication Required', description: 'Please sign in to use the symptom checker.', variant: 'destructive' });
        navigate('/auth');
      } else {
        setIsCheckingAuth(false);
      }
    };
    checkAuth();
  }, [navigate, toast]);

  // Load a past session's messages
  const loadSession = useCallback(async (sid: string) => {
    if (sid === sessionId) return;
    setIsLoadingSession(true);
    try {
      const { data: msgs, error } = await supabase
        .from('symptom_messages')
        .select('role, content')
        .eq('session_id', sid)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setSessionId(sid);
      setMessages((msgs || []).map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })));
      setAnalysisSaved(true); // past sessions are already saved
      setLastAssistantMsg(
        (msgs || []).filter(m => m.role === 'assistant').pop()?.content || null
      );
    } catch (err: any) {
      console.error('Failed to load session:', err);
      toast({ title: 'Error', description: 'Failed to load conversation.', variant: 'destructive' });
    } finally {
      setIsLoadingSession(false);
    }
  }, [sessionId, toast]);

  // Start new chat
  const handleNewChat = useCallback(() => {
    setSessionId(null);
    setMessages([]);
    setAnalysisSaved(false);
    setLastAssistantMsg(null);
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMessage = text.trim();

    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('symptom-checker', {
        body: { sessionId, message: userMessage }
      });
      if (error) throw error;

      if (!sessionId && data.sessionId) {
        setSessionId(data.sessionId);
        // Refresh sidebar to show the new session
        setRefreshSidebar(prev => prev + 1);
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);
      setLastAssistantMsg(data.message);
      tts.speak(data.message);
    } catch (error: any) {
      console.error('Error sending message:', error);
      toast({ title: 'Error', description: error.message || 'Failed to send message.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, sessionId, tts, toast]);

  const handleTextSend = () => {
    if (inputValue.trim()) {
      sendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  // Auto-save analysis
  const handleSaveAnalysis = useCallback(async (autoSave = false) => {
    if (!sessionId || messages.length < 4 || analysisSaved) {
      if (!autoSave && messages.length < 4) {
        toast({ title: 'Not enough data', description: 'Have a longer conversation before saving analysis', variant: 'destructive' });
      }
      return;
    }
    setIsSavingAnalysis(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      const { error } = await supabase.functions.invoke('save-health-analysis', { body: { sessionId } });
      if (error) throw error;
      setAnalysisSaved(true);
      if (!autoSave) toast({ title: 'Analysis Saved', description: 'Visible in your dashboard.' });
    } catch (error: any) {
      if (!autoSave) toast({ title: 'Error', description: error.message || 'Failed to save.', variant: 'destructive' });
    } finally {
      setIsSavingAnalysis(false);
    }
  }, [sessionId, messages.length, analysisSaved, toast]);

  useEffect(() => {
    if (sessionId && messages.length >= 4 && !analysisSaved && !isSavingAnalysis) {
      handleSaveAnalysis(true);
    }
  }, [messages.length, sessionId, analysisSaved, handleSaveAnalysis, isSavingAnalysis]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <CompactLoader message="Checking authentication..." submessage="Please wait" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex relative">
      <Suspense fallback={null}>
        <DottedSurface className="fixed inset-0 z-0 opacity-80" />
      </Suspense>

      {/* Chat History Sidebar */}
      <ChatHistorySidebar
        activeSessionId={sessionId}
        onSelectSession={loadSession}
        onNewChat={handleNewChat}
        refreshTrigger={refreshSidebar}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <img src={logo} alt="CureVia.Ai" className="h-7 w-auto" />
              <div className="border-l border-border h-6 mx-2" />
              <h1 className="text-base font-bold text-primary">AI Symptom Checker</h1>
            </div>
            <div className="flex items-center gap-2">
              {tts.isSupported && (
                <Button variant="ghost" size="icon" onClick={tts.toggleVoice} className="h-8 w-8" title={tts.voiceEnabled ? 'Mute voice' : 'Enable voice'}>
                  {tts.voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </Button>
              )}
              {sessionId && messages.length >= 4 && !analysisSaved && (
                <Button variant="outline" size="sm" onClick={() => handleSaveAnalysis(false)} disabled={isSavingAnalysis}>
                  <Save className="w-4 h-4 mr-2" />
                  {isSavingAnalysis ? 'Saving...' : 'Save Analysis'}
                </Button>
              )}
              {analysisSaved && (
                <span className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">✓ Saved</span>
              )}
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 px-4 py-6 overflow-y-auto">
          {isLoadingSession ? (
            <div className="flex items-center justify-center h-full">
              <CompactLoader message="Loading conversation..." submessage="Please wait" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center p-4 animate-pulse-glow">
                <img src={logo} alt="CureVia.Ai" className="w-full h-full object-contain drop-shadow-lg" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">How can I help you today?</h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Describe your symptoms and I'll provide personalized health recommendations.
                </p>
                <p className="text-xs text-muted-foreground mt-3">🎤 Tap the mic to speak, or type your symptoms below</p>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((msg, idx) => {
                const isLastAssistant = msg.role === 'assistant' && !messages.slice(idx + 1).some(m => m.role === 'assistant');
                const symptomText = messages
                  .slice(0, idx + 1)
                  .filter(m => m.role === 'user')
                  .map(m => m.content)
                  .join(', ');
                return (
                  <div key={idx}>
                    <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user' ? 'bg-primary text-primary-foreground ml-auto' : 'bg-card border'
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                    {isLastAssistant && (
                      <HospitalSuggestions
                        symptoms={symptomText}
                        visible={!!symptomText}
                      />
                    )}
                  </div>
                );
              })}
              {isLoading && (
                <div className="flex justify-center py-4">
                  <CompactLoader message="Analyzing symptoms..." submessage="Matching with health database" />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm border-t border-border">
          <div className="px-4 py-3 max-w-3xl mx-auto">
            <ChatInput
              value={inputValue}
              onChange={setInputValue}
              onSend={handleTextSend}
              isLoading={isLoading}
              onToggleMic={() => setVoiceOpen(true)}
              micSupported={true}
            />
          </div>
        </div>
      </div>

      {/* Voice Overlay */}
      <AnimatePresence>
        {voiceOpen && (
          <VoiceOverlay
            open={voiceOpen}
            onClose={() => setVoiceOpen(false)}
            onSend={sendMessage}
            isLoading={isLoading}
            lastResponse={lastAssistantMsg}
            isSpeaking={tts.isSpeaking}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default SymptomChecker;
