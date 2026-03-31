import { useNavigate } from "react-router-dom";
import { useEffect, Suspense, lazy } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Calendar, Heart, Pill, Stethoscope, Users } from "lucide-react";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/theme-toggle";
import logo from "@/assets/logo.png";
import { EmailSignup } from "@/components/newsletter/EmailSignup";

const GenerativeMountainScene = lazy(() => import("@/components/ui/mountain-scene"));
const Index = () => {
  const navigate = useNavigate();
  const {
    session,
    isLoading
  } = useAuth();
  useEffect(() => {
    if (!isLoading && session) {
      navigate('/dashboard', {
        replace: true
      });
    }
  }, [session, isLoading, navigate]);
  const features = [{
    icon: <Stethoscope className="h-8 w-8" />,
    title: "AI Symptom Checker",
    description: "Get instant health insights powered by advanced AI",
    action: () => navigate("/symptom-checker")
  }, {
    icon: <Calendar className="h-8 w-8" />,
    title: "Book Appointments",
    description: "Schedule visits with healthcare providers easily",
    action: () => navigate("/dashboard")
  }, {
    icon: <Activity className="h-8 w-8" />,
    title: "Health Tracking",
    description: "Monitor your wellness journey with smart analytics",
    action: () => navigate("/dashboard")
  }, {
    icon: <Pill className="h-8 w-8" />,
    title: "Medication Reminders",
    description: "Never miss a dose with intelligent notifications",
    action: () => navigate("/dashboard")
  }, {
    icon: <Heart className="h-8 w-8" />,
    title: "Wellness Tips",
    description: "Personalized health recommendations daily",
    action: () => navigate("/dashboard")
  }, {
    icon: <Users className="h-8 w-8" />,
    title: "Family Health",
    description: "Manage healthcare for your entire family",
    action: () => navigate("/dashboard")
  }];
  return <div className="min-h-screen">
      {/* Theme Toggle - fixed top right */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      {/* Hero Section with 3D Mountain Scene */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center bg-[#0a1628]">
        {/* 3D Background */}
        <Suspense fallback={<div className="absolute inset-0 bg-[#0a1628]" />}>
          <GenerativeMountainScene />
        </Suspense>

        {/* Overlay gradient for readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a1628]/40 via-transparent to-[#0a1628]/80 pointer-events-none" />

        {/* Content */}
        <div className="container relative z-10 mx-auto px-4 py-20 lg:py-32">
          <div className="flex flex-col items-center text-center">
            <img src={logo} alt="CureVia.Ai" className="mb-8 h-32 w-auto drop-shadow-2xl" />
            <h1 className="mb-6 text-5xl font-bold leading-tight text-white lg:text-7xl drop-shadow-lg">
              Your Personal Health
              <br />
              <span className="text-sky-300">Assistant</span>
            </h1>
            <p className="mb-10 max-w-2xl text-lg text-white/90 lg:text-xl drop-shadow-md">
              Experience the future of healthcare with AI-powered symptom checking, 
              smart appointment booking, and comprehensive wellness tracking—all in one place.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Button size="lg" onClick={() => navigate("/auth")} className="bg-white text-primary hover:bg-white/90 teal-shadow text-lg px-8 py-6">
                Sign In / Sign Up
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold text-foreground lg:text-5xl">
              Comprehensive Health Solutions
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Everything you need to take control of your health journey, 
              powered by cutting-edge technology and compassionate care.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <div key={index} className="group relative rounded-2xl cursor-pointer" onClick={feature.action}>
                <GlowingEffect
                  spread={60}
                  glow={true}
                  disabled={false}
                  proximity={100}
                  inactiveZone={0.01}
                  borderWidth={3}
                  blur={6}
                  variant="default"
                />
                <Card className="relative border-2 transition-all duration-300 hover:shadow-lg card-shadow h-full">
                  <CardHeader>
                    <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary to-accent text-white transition-transform duration-300 group-hover:scale-110">
                      {feature.icon}
                    </div>
                    <CardTitle className="text-2xl">{feature.title}</CardTitle>
                    <CardDescription className="text-base">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Signup Section */}
      <EmailSignup />

      {/* CTA Section */}
      <section className="accent-gradient py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-6 text-4xl font-bold text-primary lg:text-5xl">
            Ready to Transform Your Health?
          </h2>
          <p className="mb-10 text-lg text-primary/80 lg:text-xl">
            Join thousands of users who trust CureVia.Ai for their healthcare needs.
          </p>
          <Button size="lg" onClick={() => navigate("/auth")} className="bg-primary text-white hover:bg-primary-hover navy-shadow text-lg px-10 py-6">
            Get Started Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card py-12">
        <div className="container mx-auto px-4 text-center">
          <img src={logo} alt="CureVia.Ai" className="mx-auto mb-4 h-16 w-auto" />
          <p className="text-muted-foreground">
            © 2025 CureVia.Ai. Your trusted health companion.
          </p>
        </div>
      </footer>
    </div>;
};
export default Index;