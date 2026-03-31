import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NewsletterConfirmationRequest {
  email: string;
  name?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, name }: NewsletterConfirmationRequest = await req.json();

    if (!email) {
      return new Response(
        JSON.stringify({ success: false, error: "Email is required" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Sending newsletter confirmation to: ${email}`);

    const emailResponse = await resend.emails.send({
      from: "CureVia.Ai <onboarding@resend.dev>",
      to: [email],
      subject: "Welcome to CureVia.Ai Newsletter! 🎉",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #2563eb; text-align: center;">You're Subscribed! 🎉</h1>
          
          <p style="font-size: 16px; color: #333; line-height: 1.6;">
            Hi ${name || 'there'},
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

    console.log("Newsletter confirmation sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error sending newsletter confirmation:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
