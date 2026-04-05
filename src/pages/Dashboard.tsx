import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Calendar, Plus, Heart, Pill, Stethoscope, Activity, Phone, Dumbbell, Info, Users, Code, Palette, TestTube, Rocket } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/theme-toggle';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { MedicationList } from '@/components/medications/MedicationList';
import { NearestCareMap } from '@/components/map/NearestCareMap';
import { AppointmentsSection } from '@/components/appointments/AppointmentsSection';
import teamGraphic from '@/assets/team-graphic.jpg';
import { HealthProfileCard } from '@/components/health/HealthProfileCard';
import { HealthProfileCompact } from '@/components/health/HealthProfileCompact';
import { FitnessWeeklySummary } from '@/components/fitness/FitnessWeeklySummary';
import { HealthAnalytics } from '@/components/health/HealthAnalytics';
import { HealthAnalyticsCompact } from '@/components/health/HealthAnalyticsCompact';
import { HealthNotifications } from '@/components/notifications/HealthNotifications';
import { LoadingOverlay } from '@/components/loading/LoadingOverlay';
import { HospitalNetwork } from '@/components/hospitals/HospitalNetwork';
import { HospitalNetworkCompact } from '@/components/hospitals/HospitalNetworkCompact';
import { DashboardHeader } from '@/components/header/DashboardHeader';
import heroHealth from '@/assets/hero-health.jpg';
import heroFitness from '@/assets/hero-fitness.jpg';
import heroAi from '@/assets/hero-ai.jpg';
import heroPersonalization from '@/assets/hero-personalization.jpg';
import ambulanceGraphic from '@/assets/ambulance-graphic.jpg';
import hospitalGraphic from '@/assets/hospital-graphic.jpg';
const heroImages = [{
  src: heroHealth,
  alt: "Health Technology"
}, {
  src: heroFitness,
  alt: "Fitness & Wellness"
}, {
  src: heroAi,
  alt: "AI Healthcare"
}, {
  src: heroPersonalization,
  alt: "Personalized Health"
}];
const Dashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const symptomQuery = searchParams.get('symptoms') || '';
  const [symptomInput, setSymptomInput] = useState('');
  const [userName, setUserName] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const healthProfileRef = useRef<HTMLElement>(null);
  const hospitalRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const {
    session,
    isLoading,
    user
  } = useAuth();
  useEffect(() => {
    if (!isLoading && !session) {
      navigate('/auth', {
        replace: true
      });
    }
  }, [session, isLoading, navigate]);

  // Auto-scroll to hospital section when coming from symptom checker
  useEffect(() => {
    if (symptomQuery && hospitalRef.current) {
      setTimeout(() => {
        hospitalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 500);
    }
  }, [symptomQuery]);
  useEffect(() => {
    const fetchUserName = async () => {
      if (user) {
        const {
          data
        } = await supabase.from('profiles').select('name').eq('id', user.id).single();
        if (data?.name) {
          setUserName(data.name);
        }
      }
    };
    fetchUserName();
  }, [user]);
  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (user) {
        const {
          count
        } = await supabase.from('user_notifications').select('*', {
          count: 'exact',
          head: true
        }).eq('user_id', user.id).eq('is_read', false);
        setUnreadCount(count || 0);
      }
    };
    fetchUnreadCount();

    // Subscribe to real-time changes
    if (user) {
      const channel = supabase.channel('notifications-changes').on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_notifications',
        filter: `user_id=eq.${user.id}`
      }, () => {
        fetchUnreadCount();
      }).subscribe();
      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);
  if (isLoading) {
    return <LoadingOverlay message="Loading dashboard..." submessage="Preparing your health data" fullScreen />;
  }
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: 'Signed out',
      description: 'You have been signed out successfully'
    });
    navigate('/auth', {
      replace: true
    });
  };
  const scrollToHealthProfile = () => {
    healthProfileRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };
  return <div className="min-h-screen bg-background relative">
      {/* Floating Medical Icons Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <Stethoscope className="floating-icon float-animation text-secondary" size={100} style={{
        top: '10%',
        left: '5%'
      }} />
        <Heart className="floating-icon float-delayed-animation text-primary" size={80} style={{
        top: '60%',
        right: '8%'
      }} />
        <Pill className="floating-icon float-slow-animation text-accent" size={90} style={{
        bottom: '15%',
        left: '15%'
      }} />
        <Activity className="floating-icon float-animation text-secondary" size={70} style={{
        top: '30%',
        right: '20%'
      }} />
        <Stethoscope className="floating-icon float-slow-animation text-accent" size={75} style={{
        bottom: '40%',
        right: '5%'
      }} />
        <Heart className="floating-icon float-delayed-animation text-primary" size={65} style={{
        top: '45%',
        left: '10%'
      }} />
        <Pill className="floating-icon float-animation text-secondary" size={85} style={{
        top: '75%',
        right: '15%'
      }} />
        <Activity className="floating-icon float-slow-animation text-accent" size={60} style={{
        bottom: '25%',
        left: '40%'
      }} />
        <Stethoscope className="floating-icon float-delayed-animation text-primary" size={70} style={{
        top: '20%',
        right: '35%'
      }} />
      </div>

      {/* Development Alert Banner */}
      

      {/* Header */}
      <DashboardHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden z-10">
        <div className="absolute inset-0 hero-gradient opacity-95" />
        <div className="relative container mx-auto px-4 py-12 border-0 border-none border-destructive-foreground">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="text-white">
              {userName && <p className="text-xl mb-2 opacity-90">Hi, {userName}! 👋</p>}
              <h2 className="text-4xl lg:text-5xl font-bold mb-4">
                Your Health, Our Priority
              </h2>
              <p className="text-lg mb-6 opacity-90">AI-powered health assistant for smarter healthcare decisions with LLMs & Knowledge Graphs. Check symptoms, book appointments, Find Better Health Care and manage your wellness journey.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                
                
              </div>
            </div>
            <div className="hidden lg:block relative">
              <div className="hero-showcase">
                {heroImages.map((image, index) => (
                  <div
                    key={index}
                    className="hero-showcase-card"
                    style={{ animationDelay: `${index * 3}s` }}
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <span className="absolute bottom-4 left-4 text-white font-semibold text-sm tracking-wide drop-shadow-lg">
                      {image.alt}
                    </span>
                  </div>
                ))}
                {/* Decorative glow */}
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 rounded-3xl blur-2xl hero-showcase-glow -z-10" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Health Notifications */}
      <section className="container mx-auto px-4 py-8 relative z-10">
        <HealthNotifications />
      </section>


      {/* Quick Symptom Checker */}

      <section className="container mx-auto px-4 py-8 relative z-10">
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Search className="w-5 h-5 mr-2 text-primary" />
              Quick Symptom Check
            </CardTitle>
            <CardDescription>
              Describe your symptoms and get AI-powered health recommendations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <Input placeholder="Describe your symptoms (e.g., 'I have a headache and fever')" value={symptomInput} onChange={(e) => setSymptomInput(e.target.value)} className="flex-1" />
              <Button onClick={() => navigate('/symptom-checker')} className="transition-smooth font-sans font-bold rounded-xl bg-primary text-primary-foreground text-sm">
                <Search className="w-4 h-4 mr-2" />
                Analyze Symptoms
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              * This tool provides general guidance only. Consult healthcare professionals for serious concerns.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Medications Management */}
      <section className="container mx-auto px-4 py-8 relative z-10">
        <MedicationList />
      </section>

      {/* Nearest Care Map */}

      {/* Appointments Section */}
      

      {/* Fitness Weekly Summary */}
      <section className="container mx-auto px-4 py-8 relative z-10">
        <FitnessWeeklySummary />
      </section>

      {/* Health Analytics & Hospital Network */}
      <section ref={hospitalRef} className="container mx-auto px-4 py-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <HealthAnalyticsCompact />
          <HospitalNetworkCompact 
            initialSearch={symptomQuery} 
            autoOpen={!!symptomQuery} 
          />
        </div>
      </section>

      {/* Our Services Section */}
      <section className="container mx-auto px-4 py-12 relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">Our Healthcare Services</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">Comprehensive healthcare solutions powered by AI technology to keep you and your loved ones healthy</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden border-0 bg-gradient-to-br from-card to-card/80">
            <div className="h-48 overflow-hidden bg-[#f8f6f0]">
              <img src={ambulanceGraphic} alt="Emergency Services" className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" />
            </div>
            <CardContent className="p-5 text-center">
              <h3 className="font-bold text-lg mb-2">Emergency Care</h3>
              <p className="text-sm text-muted-foreground mb-3">24/7 emergency response and ambulance services</p>
              <a href="tel:108" className="inline-flex items-center gap-2 bg-destructive text-destructive-foreground px-4 py-2 rounded-full font-semibold hover:bg-destructive/90 transition-colors">
                <Phone className="w-4 h-4" />
                Call 108
              </a>
            </CardContent>
          </Card>
          
          <Card className="group hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden border-0 bg-gradient-to-br from-card to-card/80 cursor-pointer" onClick={() => setAboutOpen(true)}>
            <div className="h-48 overflow-hidden bg-muted">
              <img src={teamGraphic} alt="Our Team" className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" />
            </div>
            <CardContent className="p-5 text-center">
              <h3 className="font-bold text-lg mb-2">About Us</h3>
              <p className="text-sm text-muted-foreground">Tap to learn more about our app & team</p>
            </CardContent>
          </Card>

          {/* About Dialog */}
          <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl">
                  <Info className="w-5 h-5 text-primary" />
                  About HealthCare AI
                </DialogTitle>
                <DialogDescription>Your AI-powered health companion</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  HealthCare AI is an intelligent health assistant that leverages advanced AI models and knowledge graphs to help you make smarter healthcare decisions. From symptom analysis to medication management, fitness tracking, and finding nearby hospitals — we've got you covered 24/7.
                </p>
                <div>
                  <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    Our Team
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                      <Palette className="w-4 h-4 text-accent-foreground" />
                      <div>
                        <p className="font-medium text-sm">Harini</p>
                        <p className="text-xs text-muted-foreground">Designer & Architect</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                      <Code className="w-4 h-4 text-accent-foreground" />
                      <div>
                        <p className="font-medium text-sm">Dinakar</p>
                        <p className="text-xs text-muted-foreground">Developer</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                      <TestTube className="w-4 h-4 text-accent-foreground" />
                      <div>
                        <p className="font-medium text-sm">Bhanu Prasad</p>
                        <p className="text-xs text-muted-foreground">Tester</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                      <Rocket className="w-4 h-4 text-accent-foreground" />
                      <div>
                        <p className="font-medium text-sm">Kondal</p>
                        <p className="text-xs text-muted-foreground">Deployment</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </section>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-around py-2">
            <Button variant="ghost" className="flex-col h-auto py-3 px-2 text-primary">
              <Heart className="w-5 h-5 mb-1" />
              <span className="text-xs">Home</span>
            </Button>
            <Button variant="ghost" className="flex-col h-auto py-3 px-2" onClick={() => navigate('/symptom-checker')}>
              <Plus className="w-5 h-5 mb-1" />
              <span className="text-xs">Symptoms</span>
            </Button>
            <Button variant="ghost" className="flex-col h-auto py-3 px-2" onClick={() => navigate('/fitness')}>
              <Dumbbell className="w-5 h-5 mb-1" />
              <span className="text-xs">Fitness</span>
            </Button>
            <Button variant="ghost" className="flex-col h-auto py-3 px-2" onClick={() => navigate('/profile')}>
              <Stethoscope className="w-5 h-5 mb-1" />
              <span className="text-xs">Profile</span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Spacer for bottom navigation */}
      <div className="h-20" />
    </div>;};
export default Dashboard;