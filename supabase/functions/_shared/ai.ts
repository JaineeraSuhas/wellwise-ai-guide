import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

export const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

/** A client that acts as the signed-in caller (row-level security applies), or null. */
export async function signedInUser(req: Request) {
  const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
  const { data } = await client.auth.getUser(token);
  return data.user ? { client, user: data.user } : null;
}

/** Ask Gemini through its OpenAI-compatible endpoint. */
export async function askGemini(messages: unknown[]): Promise<string> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: Deno.env.get("GEMINI_MODEL") ?? "gemini-flash-latest", messages }),
  });
  if (!res.ok) {
    console.error("Gemini error", res.status, await res.text());
    throw new Error(res.status === 429 ? "Rate limit reached. Try again shortly." : "The AI service failed.");
  }
  const data = await res.json();
  return data.choices[0].message.content;
}

export const SAFETY =
  "You give general health information, not a diagnosis, and never prescribe medicines or doses. " +
  "If there are signs of an emergency (chest pain, trouble breathing, stroke signs, heavy bleeding, " +
  "thoughts of self-harm), say first to contact local emergency services now (112 in India). " +
  "Recommend seeing a qualified professional when appropriate.";
