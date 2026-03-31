import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const requestSchema = z.object({
  email: z.string().email('Invalid email address').max(255),
  name: z.string().trim().max(100).optional()
});

// Simple in-memory rate limiting
const rateLimitMap = new Map<string, number[]>();
function isRateLimited(key: string): boolean {
  const now = Date.now();
  const windowMs = 60000;
  const maxRequests = 3;
  const timestamps = rateLimitMap.get(key) || [];
  const recent = timestamps.filter(t => now - t < windowMs);
  if (recent.length >= maxRequests) return true;
  recent.push(now);
  rateLimitMap.set(key, recent);
  return false;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const validationResult = requestSchema.safeParse(body);
    
    if (!validationResult.success) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid input', details: validationResult.error.errors[0].message }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { email, name } = validationResult.data;

    if (isRateLimited(email)) {
      return new Response(
        JSON.stringify({ success: false, error: 'Rate limited' }),
        { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Sending welcome email to: ${email}`);

    const emailResponse = await resend.emails.send({
      from: "CureVia.Ai <onboarding@resend.dev>",
      to: [email],
      subject: "Welcome to CureVia.Ai - Successfully Signed Up!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #2563eb; text-align: center;">Welcome to CureVia.Ai! 🎉</h1>
          <p style="font-size: 16px; color: #333; line-height: 1.6;">Hi ${name || 'there'},</p>
          <p style="font-size: 16px; color: #333; line-height: 1.6;">
            Thank you for signing up for <strong>CureVia.Ai</strong> - Your Personal Health Assistant!
          </p>
          <div style="background-color: #f0f9ff; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #1e40af;">✓ Your account has been successfully created</p>
          </div>
          <p style="font-size: 16px; color: #333; line-height: 1.6;">You can now access all our features:</p>
          <ul style="font-size: 16px; color: #333; line-height: 1.8;">
            <li>🏥 AI-Powered Symptom Checker</li>
            <li>💊 Medication Management</li>
            <li>📅 Appointment Scheduling</li>
            <li>📍 Find Nearest Healthcare Facilities</li>
            <li>👤 Personal Health Profile</li>
          </ul>
          <p style="font-size: 14px; color: #666; line-height: 1.6; margin-top: 30px;">
            If you have any questions, feel free to reach out to our support team.
          </p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
          <p style="font-size: 12px; color: #999; text-align: center;">
            Best regards,<br><strong>The CureVia.Ai Team</strong><br>Your Personal Health Assistant
          </p>
        </div>
      `,
    });

    console.log("Welcome email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending welcome email:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
