import { encodeBase64 } from "https://deno.land/std@0.224.0/encoding/base64.ts";
import { askGemini, corsHeaders, reply, SAFETY, signedInUser } from "../_shared/ai.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const session = await signedInUser(req);
    if (!session) return reply({ error: "Please sign in." }, 401);

    const { path, imageType } = await req.json();
    if (typeof path !== "string" || !path.startsWith(`${session.user.id}/`) || path.includes("..")) {
      return reply({ error: "Unknown image." }, 400);
    }

    const { data: file, error } = await session.client.storage.from("health-images").download(path);
    if (error || !file) return reply({ error: "Unknown image." }, 404);
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      return reply({ error: "Use an image under 5 MB." }, 400);
    }

    const url = `data:${file.type};base64,${encodeBase64(new Uint8Array(await file.arrayBuffer()))}`;
    const kind = String(imageType ?? "").slice(0, 60) || "health";
    const analysis = await askGemini([
      { role: "system", content: SAFETY },
      {
        role: "user",
        content: [
          { type: "text", text: `The user labels this photo "${kind}". Describe what is visible, what to watch for, and whether to see a doctor. Say clearly if the photo is too unclear to judge.` },
          { type: "image_url", image_url: { url } },
        ],
      },
    ]);
    return reply({ analysis });
  } catch (error) {
    console.error(error);
    return reply({ error: error instanceof Error ? error.message : "Something went wrong." }, 500);
  }
});
