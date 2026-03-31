 import { useState, useEffect } from 'react';
 import { Heart, FileText, AlertCircle } from 'lucide-react';
 import { Dialog, DialogContent } from '@/components/ui/dialog';
 import { HealthProfileCard } from './HealthProfileCard';
 import { useAuth } from '@/contexts/AuthContext';
 import { supabase } from '@/integrations/supabase/client';
 
 export const HealthProfileCompact = () => {
   const [profileCount, setProfileCount] = useState(0);
   const [latestSeverity, setLatestSeverity] = useState<string | null>(null);
   const [isLoading, setIsLoading] = useState(true);
   const [isOpen, setIsOpen] = useState(false);
   const { user } = useAuth();
 
   useEffect(() => {
     loadStats();
   }, [user]);
 
   const loadStats = async () => {
     if (!user) return;
 
     try {
       const { data, error } = await supabase
         .from('health_profiles')
         .select('severity')
         .eq('user_id', user.id)
         .order('created_at', { ascending: false });
 
       if (error) throw error;
 
       if (data) {
         setProfileCount(data.length);
         if (data.length > 0) {
           setLatestSeverity(data[0].severity);
         }
       }
     } catch (error) {
       console.error('Error loading health profile stats:', error);
     } finally {
       setIsLoading(false);
     }
   };
 
   const getSeverityColor = () => {
     switch (latestSeverity) {
       case 'high': return 'text-red-500';
       case 'medium': return 'text-amber-500';
       case 'low': return 'text-green-500';
       default: return 'text-muted-foreground';
     }
   };
 
   return (
     <>
       <div 
         onClick={() => setIsOpen(true)}
         className="p-6 rounded-2xl bg-gradient-to-br from-rose-50 via-pink-50 to-red-50 dark:from-rose-950/40 dark:via-pink-950/30 dark:to-red-950/40 border border-rose-200/50 dark:border-rose-800/30 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group"
       >
         <div className="flex items-center gap-4">
           {/* Icon */}
           <div className="relative flex-shrink-0">
             <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center shadow-lg shadow-rose-500/30 group-hover:shadow-rose-500/50 transition-shadow">
               <Heart className="w-7 h-7 text-white" />
             </div>
             {latestSeverity === 'high' && (
               <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-400 to-red-500 rounded-full flex items-center justify-center animate-pulse">
                 <AlertCircle className="w-3 h-3 text-white" />
               </div>
             )}
           </div>
 
           {/* Content */}
           <div className="flex-1 min-w-0">
             <h3 className="font-semibold text-foreground mb-1">Health Profile</h3>
             <div className="flex items-center gap-3 text-sm">
               <div className="flex items-center gap-1 text-muted-foreground">
                 <FileText className="w-3.5 h-3.5" />
                 <span>{isLoading ? '...' : `${profileCount} records`}</span>
               </div>
               {latestSeverity && (
                 <span className={`text-xs capitalize ${getSeverityColor()}`}>
                   Latest: {latestSeverity}
                 </span>
               )}
             </div>
             <p className="text-xs text-muted-foreground mt-1">
               {profileCount === 0 
                 ? 'No health records yet' 
                 : 'View symptom history & recommendations'}
             </p>
           </div>
 
           {/* Arrow indicator */}
           <div className="flex-shrink-0 text-muted-foreground group-hover:text-foreground transition-colors">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
             </svg>
           </div>
         </div>
       </div>
       
       <Dialog open={isOpen} onOpenChange={setIsOpen}>
         <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 border-0 bg-transparent">
           <HealthProfileCard />
         </DialogContent>
       </Dialog>
     </>
   );
 };