import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Bell, Heart, Shield, Sparkles, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { z } from "zod";

// Input validation schema
const newsletterSchema = z.object({
  email: z.string()
    .trim()
    .email({ message: "Please enter a valid email address" })
    .max(255, { message: "Email must be less than 255 characters" }),
  name: z.string()
    .trim()
    .max(100, { message: "Name must be less than 100 characters" })
    .optional()
    .transform(val => val === "" ? undefined : val)
});

const benefits = [
  {
    icon: <Bell className="h-6 w-6" />,
    title: "Health Alerts",
    description: "Personalized health tips and reminders"
  },
  {
    icon: <Heart className="h-6 w-6" />,
    title: "Wellness Updates",
    description: "Latest wellness trends and research"
  },
  {
    icon: <Shield className="h-6 w-6" />,
    title: "Exclusive Access",
    description: "Early access to new features"
  },
  {
    icon: <Sparkles className="h-6 w-6" />,
    title: "AI Insights",
    description: "Smart health recommendations"
  }
];

export const EmailSignup = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  // Honeypot field ref - bots will fill this, humans won't see it
  const honeypotRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check honeypot - if filled, silently reject (bot detected)
    if (honeypotRef.current?.value) {
      // Pretend success to not alert the bot
      setIsSubscribed(true);
      return;
    }

    // Validate input using zod schema
    const validationResult = newsletterSchema.safeParse({ email, name });
    if (!validationResult.success) {
      const firstError = validationResult.error.errors[0];
      toast.error(firstError?.message || "Invalid input");
      return;
    }

    const validatedData = validationResult.data;

    setIsLoading(true);
    
    try {
      // Use edge function for subscription with server-side rate limiting
      const { data, error } = await supabase.functions.invoke('newsletter-subscribe', {
        body: { 
          email: validatedData.email, 
          name: validatedData.name 
        }
      });

      if (error) {
        throw error;
      }

      if (data?.error) {
        if (data.error === 'already_subscribed') {
          toast.error("You're already subscribed!");
        } else if (data.error === 'rate_limited') {
          toast.error("Too many attempts. Please try again later.");
        } else {
          throw new Error(data.error);
        }
      } else {
        setIsSubscribed(true);
        toast.success("Welcome! You've successfully subscribed. Check your inbox for confirmation.");
        setEmail("");
        setName("");
      }
    } catch (error) {
      console.error("Subscription error");
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="py-20 lg:py-28 bg-gradient-to-br from-secondary/10 via-background to-accent/10">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/20 text-secondary mb-6">
            <Mail className="h-4 w-4" />
            <span className="text-sm font-medium">Stay Connected</span>
          </div>
          <h2 className="text-4xl font-bold text-foreground lg:text-5xl mb-4">
            Get Health Updates That Matter
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join thousands of health-conscious individuals receiving personalized wellness tips, 
            exclusive features, and AI-powered health insights directly to your inbox.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 max-w-4xl mx-auto">
          {benefits.map((benefit, index) => (
            <Card key={index} className="border-0 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-4 text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-secondary to-accent text-white mb-3">
                  {benefit.icon}
                </div>
                <h3 className="font-semibold text-foreground mb-1">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Signup Form */}
        <Card className="max-w-xl mx-auto border-2 border-secondary/20 shadow-lg">
          <CardContent className="p-6 md:p-8">
            {isSubscribed ? (
              <div className="text-center py-6">
                <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-100 text-green-600 mb-4">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2">You're All Set!</h3>
                <p className="text-muted-foreground">
                  Check your inbox for a welcome message with exclusive health tips.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Honeypot field - hidden from users, bots will fill it */}
                <input
                  ref={honeypotRef}
                  type="text"
                  name="website"
                  autoComplete="off"
                  tabIndex={-1}
                  aria-hidden="true"
                  style={{ 
                    position: 'absolute', 
                    left: '-9999px', 
                    opacity: 0, 
                    height: 0, 
                    width: 0,
                    pointerEvents: 'none'
                  }}
                />
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Input
                      type="text"
                      placeholder="Your name (optional)"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-12"
                      maxLength={100}
                    />
                  </div>
                  <div>
                    <Input
                      type="email"
                      placeholder="Your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12"
                      maxLength={255}
                    />
                  </div>
                </div>
                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-12 bg-gradient-to-r from-secondary to-accent hover:opacity-90 text-white"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    "Subscribing..."
                  ) : (
                    <>
                      <Mail className="mr-2 h-5 w-5" />
                      Subscribe for Updates
                    </>
                  )}
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  We respect your privacy. Unsubscribe anytime.
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
