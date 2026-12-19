import { askGemini, corsHeaders, reply, SAFETY, signedInUser } from "../_shared/ai.ts";

// WHO passages from the Python service (ml/). Chat still works if it is not configured.
async function passages(question: string) {
  const api = Deno.env.get("RAG_API_URL");
  if (!api) return "";
  try {
    const res = await fetch(`${api}/api/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: question.slice(0, 500) }),
      signal: AbortSignal.timeout(8000),
    });
    const { sources } = await res.json();
    if (!sources?.length) return "";
    return "\nUse these WHO passages when they are relevant and name the fact sheet you used:\n" +
      sources.map((s: { topic: string; section: string; text: string }) => `- ${s.topic}, ${s.section}: ${s.text}`).join("\n");
  } catch (error) {
    console.error("RAG service unavailable", error);
    return "";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const session = await signedInUser(req);
    if (!session) return reply({ error: "Please sign in." }, 401);

    const { message, language } = await req.json();
    if (typeof message !== "string" || !message.trim() || message.length > 2000) {
      return reply({ error: "Send a message of up to 2000 characters." }, 400);
    }

    // Recent turns give follow-up questions their context. The app saves the new message first.
    const { data: rows } = await session.client
      .from("chat_messages")
      .select("role, content")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })
      .limit(10);
    const history = (rows ?? []).reverse();
    if (history.at(-1)?.content !== message) history.push({ role: "user", content: message });

    const system = `You are HealthFit AI, a clear and kind health assistant. Keep answers short. ${SAFETY} ` +
      `Reply in the language with code "${["en", "es", "fr"].includes(language) ? language : "en"}".`;
    const sources = await passages(message);
    return reply({ response: await askGemini([{ role: "system", content: system + sources }, ...history]) });
  } catch (error) {
    console.error(error);
    return reply({ error: error instanceof Error ? error.message : "Something went wrong." }, 500);
  }
});
