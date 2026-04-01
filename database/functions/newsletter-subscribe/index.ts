import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiting (resets on function cold start)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 5; // 5 requests per minute per IP

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  entry.count++;
  return false;
}

// Input validation
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255;
}

function validateName(name?: string): boolean {
  if (!name) return true;
  return name.length <= 100;
}

interface SubscribeRequest {
  email: string;
  name?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get client IP for rate limiting
    const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                     req.headers.get("cf-connecting-ip") || 
                     "unknown";

    // Check rate limit
    if (isRateLimited(clientIP)) {
      console.log(`Rate limited IP: ${clientIP}`);
      return new Response(
        JSON.stringify({ success: false, error: "rate_limited" }),
        { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { email, name }: SubscribeRequest = await req.json();

    // Validate inputs
    if (!email || !validateEmail(email)) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid email address" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!validateName(name)) {
      return new Response(
        JSON.stringify({ success: false, error: "Name too long" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Sanitize inputs
    const sanitizedEmail = email.trim().toLowerCase();
    const sanitizedName = name?.trim() || null;

    console.log(`Newsletter subscription attempt for: ${sanitizedEmail.substring(0, 3)}***`);

    // Create Supabase client with service role for database operations
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if already subscribed
    const { data: existing } = await supabase
      .from("newsletter_subscribers")
      .select("id, is_active")
      .eq("email", sanitizedEmail)
      .maybeSingle();

    if (existing?.is_active) {
      return new Response(
        JSON.stringify({ success: false, error: "already_subscribed" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Insert or update subscriber
    if (existing) {
      // Re-activate inactive subscriber
      await supabase
        .from("newsletter_subscribers")
        .update({ name: sanitizedName || existing.name, is_active: false })
        .eq("id", existing.id);
    } else {
      const { error: insertError } = await supabase
        .from("newsletter_subscribers")
        .insert({ 
          email: sanitizedEmail, 
          name: sanitizedName,
          is_active: false
        });

      if (insertError) {
        console.error("Database insert error:", insertError);
        throw insertError;
      }
    }

    // Send confirmation email
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (resendApiKey) {
      try {
        const resend = new Resend(resendApiKey);
        await resend.emails.send({
          from: "CureVia.Ai <onboarding@resend.dev>",
          to: [sanitizedEmail],
          subject: "Welcome to CureVia.Ai Newsletter! 🎉",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #2563eb; text-align: center;">You're Subscribed! 🎉</h1>
              
              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Hi ${sanitizedName || "there"},
              </p>
              
              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Thank you for subscribing to the <strong>CureVia.Ai Newsletter</strong>!
              </p>
              
              <div style="background-color: #f0f9ff; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0;">
                <p style="margin: 0; color: #1e40af;">
                  ✓ You're now on our list for exclusive health updates
                </p>
              </div>
              
              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Here's what you can expect:
              </p>
              
              <ul style="font-size: 16px; color: #333; line-height: 1.8;">
                <li>🔔 Personalized health alerts and reminders</li>
                <li>❤️ Latest wellness trends and research</li>
                <li>🛡️ Early access to new features</li>
                <li>✨ AI-powered health recommendations</li>
              </ul>
              
              <p style="font-size: 14px; color: #666; line-height: 1.6; margin-top: 30px;">
                We respect your privacy and will never spam you. You can unsubscribe at any time.
              </p>
              
              <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
              
              <p style="font-size: 12px; color: #999; text-align: center;">
                Best regards,<br>
                <strong>The CureVia.Ai Team</strong><br>
                Your Personal Health Assistant
              </p>
            </div>
          `,
        });
        
        // Activate the subscription after successful email
        await supabase
          .from("newsletter_subscribers")
          .update({ is_active: true })
          .eq("email", sanitizedEmail);
          
        console.log("Newsletter subscription and confirmation email sent successfully");
      } catch (emailError) {
        console.error("Failed to send confirmation email:", emailError);
        // Still count as success - subscription is saved
      }
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Newsletter subscription error:", errorMessage);
    return new Response(
      JSON.stringify({ success: false, error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
