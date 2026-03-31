import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Extract and verify authentication token
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }), 
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { sessionId } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Create client with anon key to respect RLS
    const supabase = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
      global: {
        headers: { Authorization: authHeader },
      },
    });

    // Verify the user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }), 
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Get conversation history
    const { data: messages } = await supabase
      .from('symptom_messages')
      .select('role, content')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (!messages || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No conversation found' }), 
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // System prompt for health analysis
    const analysisPrompt = `Based on the following symptom checker conversation, provide:
1. A summary of the main symptoms reported (2-3 sentences)
2. A brief analysis of possible conditions or concerns (2-3 sentences)
3. Key recommendations for next steps (bullet points)
4. A severity assessment (low, medium, or high)

Format the response as JSON with these keys:
{
  "symptoms": "summary of symptoms",
  "analysis": "brief analysis",
  "recommendations": "bullet point recommendations",
  "severity": "low|medium|high"
}

Conversation:
${messages.map(m => `${m.role}: ${m.content}`).join('\n\n')}`;

    // Call Lovable AI Gateway for analysis
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'user', content: analysisPrompt }
        ],
        temperature: 0.5,
      }),
    });

    if (!response.ok) {
      console.error('AI Gateway error:', response.status);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const analysisText = data.choices[0].message.content;

    // Parse the JSON response from AI
    let analysisData;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = analysisText.match(/```json\s*(\{[\s\S]*?\})\s*```/) || analysisText.match(/(\{[\s\S]*?\})/);
      const jsonStr = jsonMatch ? jsonMatch[1] : analysisText;
      analysisData = JSON.parse(jsonStr);
    } catch (e) {
      console.error('Error parsing AI response:', e);
      // Fallback parsing
      analysisData = {
        symptoms: messages.filter(m => m.role === 'user').map(m => m.content).join(', ').substring(0, 500),
        analysis: 'Analysis could not be generated automatically. Please review your conversation history.',
        recommendations: 'Consult a healthcare professional for personalized advice.',
        severity: 'medium'
      };
    }

    // Save to health_profiles table
    const { data: profile, error: insertError } = await supabase
      .from('health_profiles')
      .insert({
        user_id: user.id,
        session_id: sessionId,
        symptoms: analysisData.symptoms,
        analysis: analysisData.analysis,
        recommendations: analysisData.recommendations,
        severity: analysisData.severity,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    return new Response(
      JSON.stringify({ 
        success: true,
        profile
      }), 
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in save-health-analysis function:', error);
    return new Response(
      JSON.stringify({ error: error.message }), 
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});