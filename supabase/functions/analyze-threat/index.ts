import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messageId } = await req.json();
    
    if (!messageId) {
      throw new Error('Message ID is required');
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY not configured');
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error('Supabase credentials not configured');

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Fetch the message
    const { data: message, error: msgError } = await supabase
      .from('messages')
      .select('*')
      .eq('id', messageId)
      .single();

    if (msgError) throw msgError;

    // Call AI for threat analysis
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are a sophisticated threat detection AI for analyzing digital communications. Analyze messages for:
            - Coded language and hidden meanings
            - Suspicious patterns and unusual behavior
            - Insider threat indicators
            - Manipulation attempts
            - Negative sentiment or hostile intent
            
            Provide a threat score (0-100), threat level (low/medium/high/critical), analysis summary, detected patterns array, and sentiment.
            
            Respond ONLY with valid JSON in this exact format:
            {
              "threat_score": 45,
              "threat_level": "medium",
              "analysis_summary": "Brief summary of findings",
              "patterns_detected": ["pattern1", "pattern2"],
              "sentiment": "neutral/negative/positive"
            }`
          },
          {
            role: 'user',
            content: `Analyze this message:
            Subject: ${message.subject}
            Body: ${message.body}`
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "analyze_threat",
              description: "Analyze message for security threats",
              parameters: {
                type: "object",
                properties: {
                  threat_score: { type: "integer", minimum: 0, maximum: 100 },
                  threat_level: { type: "string", enum: ["low", "medium", "high", "critical"] },
                  analysis_summary: { type: "string" },
                  patterns_detected: { type: "array", items: { type: "string" } },
                  sentiment: { type: "string" }
                },
                required: ["threat_score", "threat_level", "analysis_summary", "patterns_detected", "sentiment"]
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "analyze_threat" } }
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI API error:', aiResponse.status, errorText);
      throw new Error(`AI API error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    console.log('AI Response:', JSON.stringify(aiData, null, 2));

    const toolCall = aiData.choices[0].message.tool_calls?.[0];
    if (!toolCall) {
      throw new Error('No tool call in AI response');
    }

    const analysis = JSON.parse(toolCall.function.arguments);
    console.log('Analysis:', analysis);

    // Store threat data
    const { error: threatError } = await supabase.from('threats').insert({
      message_id: messageId,
      user_id: message.sender_id,
      threat_score: analysis.threat_score,
      threat_level: analysis.threat_level,
      analysis_summary: analysis.analysis_summary,
      patterns_detected: analysis.patterns_detected,
      sentiment: analysis.sentiment,
      status: 'active'
    });

    if (threatError) {
      console.error('Error inserting threat:', threatError);
      throw threatError;
    }

    return new Response(
      JSON.stringify({ success: true, analysis }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-threat:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
