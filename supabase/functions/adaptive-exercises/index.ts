import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const TYPES = new Set([
  "listen-and-choose", "dictation", "speed-ladder", "shadowing", "fill-the-gap",
  "word-order", "minimal-pairs", "numbers-spelling", "variety-listening", "ab-loop",
]);

function validExercise(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== "string" || !item.id || !TYPES.has(String(item.type)) ||
    typeof item.title_pt !== "string" || !item.title_pt.trim() ||
    typeof item.instruction_pt !== "string" || !item.instruction_pt.trim() ||
    typeof item.prompt_en !== "string" || !item.prompt_en.trim() || item.prompt_en.length > 500 ||
    typeof item.translation_pt !== "string" || item.translation_pt.length > 500 ||
    typeof item.answer !== "string" || !item.answer.trim() || item.answer.length > 240) return false;
  if (item.type === "listen-and-choose") {
    return Array.isArray(item.options) && item.options.length >= 2 && item.options.length <= 6 &&
      item.options.every(option => typeof option === "string" && option.trim()) && item.options.includes(item.answer);
  }
  if (item.type === "word-order") {
    return Array.isArray(item.words) && item.words.length >= 2 && item.words.length <= 20 &&
      item.words.every(word => typeof word === "string" && word.trim());
  }
  if (item.type === "minimal-pairs") {
    if (!item.pair || typeof item.pair !== "object") return false;
    const pair = item.pair as Record<string, unknown>;
    return ["left","right","left_pt","right_pt"].every(key =>
      typeof pair[key] === "string" && (pair[key] as string).trim()) &&
      (item.answer === pair.left || item.answer === pair.right);
  }
  if (item.type === "numbers-spelling") return typeof item.category === "string" && !!item.category.trim();
  if (item.type === "ab-loop") return item.prompt_en.length <= 180;
  return true;
}

async function askLovable(system: string, user: string, maxTokens: number) {
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) throw new Response("Lovable AI is not configured", { status: 503 });
  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      temperature: 0.75,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
    }),
  });
  if (!response.ok) throw new Response(await response.text(), { status: response.status });
  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content !== "string") throw new Error("Empty AI response");
  return JSON.parse(content);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    if (body.action === "generate") {
      const seeds = Array.isArray(body.seeds) ? body.seeds.filter(validExercise).slice(0, 12) : [];
      if (seeds.length < 4) return json({ error: "At least four valid exercise seeds are required" }, 400);
      const count = Math.min(8, Math.max(4, Number(body.count) || 8));
      const system = `Você é um professor de inglês para brasileiros iniciantes A1/A2. Crie exercícios realmente variados, claros e pedagógicos. Não faça apenas paráfrases repetitivas. Varie contexto, vocabulário e estrutura gramatical sem sair do nível. Preserve exatamente os tipos permitidos e o formato de dados. Não invente explicações incorretas. Retorne SOMENTE JSON válido no formato {"exercises":[...]}. Cada item deve ter id, type, title_pt, instruction_pt, prompt_en, translation_pt, answer. Para listen-and-choose inclua options com 4 alternativas e uma correta. Para word-order inclua words embaralhadas. Para fill-the-gap, prompt_en deve conter _____ e answer apenas a palavra ausente. Para minimal-pairs inclua pair {left,right,left_pt,right_pt} e answer igual a left ou right. Para numbers-spelling inclua category e crie um único desafio coerente entre prompt_en, answer e translation_pt. Para ab-loop limite prompt_en a 180 caracteres. Nos outros tipos mantenha os campos opcionais apropriados. Cada exercício deve ter resposta verificável localmente. Não gere exercícios de fala livre que exijam correção subjetiva.`;
      const user = JSON.stringify({ count, seeds });
      const result = await askLovable(system, user, 5000);
      const exercises = Array.isArray(result?.exercises) ? result.exercises.filter(validExercise).slice(0, count) : [];
      if (exercises.length < 4) return json({ error: "AI generated an invalid exercise batch" }, 502);
      return json({ exercises, source: "ai" });
    }
    if (body.action === "feedback") {
      const results = Array.isArray(body.results) ? body.results.slice(0, 12) : [];
      if (!results.length) return json({ error: "Results are required" }, 400);
      const system = `Você é um professor de inglês acolhedor e objetivo para um brasileiro iniciante. Analise somente o desempenho resumido. Não humilhe, não invente causas fonéticas nem afirme ter ouvido áudio. Retorne JSON válido com headline, summary, strengths (até 3), focus (até 3), nextStep. Feedback em português, específico, com uma explicação curta e uma ação prática.`;
      const result = await askLovable(system, JSON.stringify(results), 1200);
      if (typeof result?.summary !== "string" || typeof result?.nextStep !== "string") return json({ error: "Invalid feedback" }, 502);
      return json(result);
    }
    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    if (error instanceof Response) return new Response(error.body, { status: error.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    return json({ error: error instanceof Error ? error.message : "Unexpected error" }, 500);
  }
});
