import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation schema
const requestSchema = z.object({
  sessionId: z.string().uuid().nullish(),
  message: z.string().trim().min(1, 'Message cannot be empty').max(5000, 'Message too long')
});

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

    // Validate input
    const body = await req.json();
    const validationResult = requestSchema.safeParse(body);
    
    if (!validationResult.success) {
      console.error('Validation error:', validationResult.error.errors);
      return new Response(
        JSON.stringify({ 
          error: 'Invalid input', 
          details: validationResult.error.errors[0].message 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { sessionId, message } = validationResult.data;
    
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

    // Get or create session
    let session;
    if (sessionId) {
      const { data } = await supabase
        .from('symptom_sessions')
        .select('*')
        .eq('id', sessionId)
        .eq('user_id', user.id)
        .single();
      session = data;
      
      if (!session) {
        return new Response(
          JSON.stringify({ error: 'Session not found or access denied' }), 
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
    } else {
      const { data, error } = await supabase
        .from('symptom_sessions')
        .insert({ user_id: user.id })
        .select()
        .single();
      
      if (error) throw error;
      session = data;
    }

    // Save user message
    await supabase
      .from('symptom_messages')
      .insert({
        session_id: session.id,
        role: 'user',
        content: message,
      });

    // Get conversation history
    const { data: messages } = await supabase
      .from('symptom_messages')
      .select('role, content')
      .eq('session_id', session.id)
      .order('created_at', { ascending: true });

    const conversationHistory = messages || [];

    // System prompt for medical symptom analysis
    const systemPrompt = `You are CureVia.Ai's AI health assistant. You provide quick, actionable health guidance.

CRITICAL RULES:
- NEVER ask more than 1 follow-up question. If the user gives enough info, skip questions entirely and go straight to analysis.
- Keep responses SHORT — max 150 words unless the situation is complex.
- For EMERGENCY symptoms (chest pain, breathing difficulty, severe bleeding, stroke signs), IMMEDIATELY say "🔴 Seek emergency care now" — no questions.
- NEVER give definitive diagnoses — say "possible causes."

RESPONSE FORMAT (use on FIRST or SECOND message when you have enough info):

**Possible Causes:**
- [Most likely cause] — brief reason
- [Second cause] — brief reason

**What You Can Do:**
- [1-2 home remedies or OTC suggestions]

**See a Doctor:** 🟢 Routine / 🟡 Within a few days / 🔴 Urgently

WHEN TO ASK A QUESTION:
- Only if the symptom is vague (e.g., "I feel bad") — ask ONE specific question like "Where exactly do you feel pain, and how long has it lasted?"
- If the user already mentioned duration, severity, or location — DO NOT ask again, just analyze.

TONE: Warm but efficient. Users want answers, not interviews.`;

    // Call Lovable AI Gateway
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          ...conversationHistory
        ],
        temperature: 0.5,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limits exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI service unavailable. Please contact support.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const assistantMessage = data.choices[0].message.content;

    // Save assistant response
    await supabase
      .from('symptom_messages')
      .insert({
        session_id: session.id,
        role: 'assistant',
        content: assistantMessage,
      });

    return new Response(
      JSON.stringify({ 
        sessionId: session.id,
        message: assistantMessage 
      }), 
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in symptom-checker function:', error);
    return new Response(
      JSON.stringify({ error: error.message }), 
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});