import { useState, useEffect } from 'react';
import { MessageSquare, Plus, ChevronLeft, ChevronRight, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { format, isToday, isYesterday, subDays, isAfter } from 'date-fns';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Session {
  id: string;
  created_at: string;
  preview: string;
}

interface ChatHistorySidebarProps {
  activeSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
  refreshTrigger?: number;
}

function groupSessions(sessions: Session[]) {
  const groups: { label: string; sessions: Session[] }[] = [];
  const today: Session[] = [];
  const yesterday: Session[] = [];
  const last7: Session[] = [];
  const last30: Session[] = [];
  const older: Session[] = [];

  const now = new Date();
  const sevenDaysAgo = subDays(now, 7);
  const thirtyDaysAgo = subDays(now, 30);

  for (const s of sessions) {
    const d = new Date(s.created_at);
    if (isToday(d)) today.push(s);
    else if (isYesterday(d)) yesterday.push(s);
    else if (isAfter(d, sevenDaysAgo)) last7.push(s);
    else if (isAfter(d, thirtyDaysAgo)) last30.push(s);
    else older.push(s);
  }

  if (today.length) groups.push({ label: 'Today', sessions: today });
  if (yesterday.length) groups.push({ label: 'Yesterday', sessions: yesterday });
  if (last7.length) groups.push({ label: 'Previous 7 Days', sessions: last7 });
  if (last30.length) groups.push({ label: 'Previous 30 Days', sessions: last30 });
  if (older.length) groups.push({ label: 'Older', sessions: older });

  return groups;
}

export function ChatHistorySidebar({
  activeSessionId,
  onSelectSession,
  onNewChat,
  refreshTrigger,
}: ChatHistorySidebarProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetchSessions = async () => {
    setIsLoading(true);
    try {
      // Get all sessions
      const { data: sessionData, error: sessionError } = await supabase
        .from('symptom_sessions')
        .select('id, created_at')
        .order('created_at', { ascending: false });

      if (sessionError) throw sessionError;
      if (!sessionData || sessionData.length === 0) {
        setSessions([]);
        return;
      }

      // Get first user message of each session for preview
      const sessionIds = sessionData.map(s => s.id);
      const { data: msgData } = await supabase
        .from('symptom_messages')
        .select('session_id, content')
        .in('session_id', sessionIds)
        .eq('role', 'user')
        .order('created_at', { ascending: true });

      // Map: first user message per session
      const previewMap = new Map<string, string>();
      for (const msg of msgData || []) {
        if (!previewMap.has(msg.session_id)) {
          previewMap.set(msg.session_id, msg.content);
        }
      }

      const result: Session[] = sessionData.map(s => ({
        id: s.id,
        created_at: s.created_at,
        preview: previewMap.get(s.id)?.slice(0, 60) || 'New conversation',
      }));

      setSessions(result);
    } catch (err) {
      console.error('Failed to load chat history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [refreshTrigger]);

  const handleDeleteClick = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    setConfirmDeleteId(sessionId);
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeletingId(confirmDeleteId);
    setConfirmDeleteId(null);
    try {
      await supabase.from('symptom_messages').delete().eq('session_id', confirmDeleteId);
      await supabase.from('symptom_sessions').delete().eq('id', confirmDeleteId);
      setSessions(prev => prev.filter(s => s.id !== confirmDeleteId));
      if (activeSessionId === confirmDeleteId) {
        onNewChat();
      }
    } catch (err) {
      console.error('Failed to delete session:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const groups = groupSessions(sessions);

  return (
    <>
      {/* Toggle button when collapsed */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15 }}
            onClick={() => setIsOpen(true)}
            className="fixed left-2 top-20 z-50 p-2 rounded-lg bg-card border border-border shadow-md hover:bg-accent transition-colors"
            title="Open chat history"
          >
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.aside
            key="sidebar"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="h-screen sticky top-0 border-r border-border bg-card/80 backdrop-blur-sm flex flex-col overflow-hidden relative z-20 shrink-0"
          >
            {/* Sidebar Header */}
            <div className="p-3 border-b border-border flex items-center justify-between gap-2">
              <Button
                onClick={onNewChat}
                size="sm"
                className="flex-1 gap-2"
              >
                <Plus className="w-4 h-4" />
                New Chat
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => setIsOpen(false)}
                title="Close sidebar"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>

            {/* Session List */}
            <ScrollArea className="flex-1">
              <div className="p-2">
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  </div>
                ) : sessions.length === 0 ? (
                  <div className="text-center py-8 px-3">
                    <MessageSquare className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No conversations yet</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Start a new chat to begin</p>
                  </div>
                ) : (
                  groups.map(group => (
                    <div key={group.label} className="mb-3">
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-2 py-1.5">
                        {group.label}
                      </p>
                      <div className="space-y-0.5">
                        {group.sessions.map(session => (
                          <motion.button
                            key={session.id}
                            layout
                            onClick={() => onSelectSession(session.id)}
                            className={cn(
                              'w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors group flex items-center gap-2',
                              activeSessionId === session.id
                                ? 'bg-primary/10 text-primary font-medium'
                                : 'hover:bg-accent text-foreground'
                            )}
                          >
                            <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-50" />
                            <span className="truncate flex-1">{session.preview}</span>
                            <button
                              onClick={(e) => handleDeleteClick(e, session.id)}
                              className="p-1 rounded hover:bg-destructive/10 text-destructive shrink-0 transition-colors"
                              title="Delete conversation"
                            >
                              {deletingId === session.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!confirmDeleteId} onOpenChange={(open) => !open && setConfirmDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this conversation and all its messages. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
