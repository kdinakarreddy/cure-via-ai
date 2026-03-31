import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting medication reminder cron job");

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase credentials");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get current time in HH:MM format
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`;
    
    console.log("Current time:", currentTime);

    // Find all active notification preferences that match the current time
    const { data: preferences, error: prefsError } = await supabase
      .from("notification_preferences")
      .select("*")
      .eq("enabled", true)
      .eq("scheduled_time", currentTime);

    if (prefsError) {
      console.error("Error fetching preferences:", prefsError);
      throw prefsError;
    }

    console.log(`Found ${preferences?.length || 0} active preferences for this time`);

    if (!preferences || preferences.length === 0) {
      return new Response(
        JSON.stringify({ message: "No scheduled notifications for this time" }),
        { headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create notifications for each preference
    const notifications = [];
    for (const pref of preferences) {
      // Get the medication details
      const { data: medication, error: medError } = await supabase
        .from("medications")
        .select("*")
        .eq("user_id", pref.user_id)
        .single();

      if (medError) {
        console.error("Error fetching medication:", medError);
        continue;
      }

      let title = "";
      let message = "";

      switch (pref.notification_type) {
        case "medication":
          title = "💊 Time to Take Your Medication";
          message = medication 
            ? `Remember to take ${medication.drug_name} (${medication.dosage}) - ${medication.frequency}`
            : "Time to take your scheduled medication";
          break;
        case "water":
          title = "💧 Hydration Reminder";
          message = "Time to drink a glass of water and stay hydrated! Aim for 8 glasses daily.";
          break;
        case "exercise":
          title = "🏋️ Exercise Time";
          message = "Time for your workout! Even 30 minutes of exercise boosts your health.";
          break;
        case "diagnosis":
          title = "🩺 Health Check Reminder";
          message = "Schedule your regular health checkup. Early detection saves lives!";
          break;
        case "meal":
          title = "🍽️ Meal Time";
          message = "Time for a healthy, balanced meal!";
          break;
        case "rest":
          title = "🛋️ Rest Break";
          message = "Take a short break to rest and recharge your mind.";
          break;
        case "sleep":
          title = "😴 Sleep Time";
          message = "Time to get quality sleep. Aim for 7-9 hours for optimal health.";
          break;
        default:
          title = "⏰ Health Reminder";
          message = "Time for your scheduled health activity";
      }

      notifications.push({
        user_id: pref.user_id,
        notification_type: pref.notification_type,
        title,
        message,
      });
    }

    // Batch insert notifications
    if (notifications.length > 0) {
      const { data: inserted, error: insertError } = await supabase
        .from("user_notifications")
        .insert(notifications)
        .select();

      if (insertError) {
        console.error("Error inserting notifications:", insertError);
        throw insertError;
      }

      console.log(`Created ${inserted?.length || 0} notifications`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        created: notifications.length,
        message: `Created ${notifications.length} notifications`,
      }),
      { headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in medication-reminder-cron:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
