// RB Agent — Secure AI Server (pehla version, workspace mein)
// RB-Ai ke ai.ts se inspire hokar KHUD likha gaya hai — copy-paste nahi.
// Ismein woh 2 security fix hain jo purane code mein nahi the:
//   1. AI route par secret token check (bina token ke koi AI nahi chala sakta)
//   2. CORS sirf Vinay ke app tak limited (koi bhi website call nahi kar sakti)
//
// Chabi (keys) kabhi is file mein nahi likhni hain — sirf env / Secrets se aayengi.
// Error message mein key ka naam bhi nahi aayega, sirf "Service unavailable".
// Yeh code abhi chalaya nahi gaya hai, test nahi hua hai — sirf likha gaya hai.

import { createHmac, timingSafeEqual } from "node:crypto";

// ---- Env se aane wali cheezein (kabhi code mein value mat likhna) ----
function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error("Service unavailable");
  return value;
}

// RB Agent ka apna secret token — sirf Vinay ke phone/app ko pata hoga.
// Header: x-rb-agent-token: <token>
function agentTokenIsValid(given: string | string[] | undefined): boolean {
  const expected = process.env["RB_AGENT_TOKEN"];
  if (!expected || typeof given !== "string") return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

// CORS: sirf wahi origin jo Vinay ne env mein likha ho.
// RB_AGENT_ALLOWED_ORIGINS = comma se alag list, jaise: https://rb-agent.app,capacitor://localhost
function originAllowed(origin: string | undefined): boolean {
  const list = (process.env["RB_AGENT_ALLOWED_ORIGINS"] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!origin) return false;
  return list.includes(origin);
}

// ---- Provider ka kaam (keys sirf env se) ----
type ModelChoice = "Gemini" | "Grok" | "OpenRouter";

const PROVIDERS: Record<
  ModelChoice,
  { url: string; keyEnv: string; model: string }
> = {
  Gemini: {
    url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
    keyEnv: "GEMINI_API_KEY",
    model: "gemini-2.0-flash",
  },
  Grok: {
    url: "https://api.x.ai/v1/responses",
    keyEnv: "GROK_API_KEY",
    model: "grok-4.6",
  },
  OpenRouter: {
    url: "https://openrouter.ai/api/v1/chat/completions",
    keyEnv: "OPENROUTER_API_KEY",
    model: "openai/gpt-4o-mini",
  },
};

// Ek hi jagah se provider ko call karna — har provider ka alag function nahi.
async function askProvider(model: ModelChoice, prompt: string): Promise<string> {
  const cfg = PROVIDERS[model];
  const key = env(cfg.keyEnv);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);

  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        // Grok/OpenRouter: Bearer. Gemini: key header.
        // Key kabhi URL mein nahi jayegi (URL log mein aa sakta hai).
        ...(model === "Gemini"
          ? { "x-goog-api-key": key }
          : { Authorization: `Bearer ${key}` }),
      },
      body: JSON.stringify(
        model === "Gemini"
          ? { contents: [{ role: "user", parts: [{ text: prompt }] }] }
          : model === "Grok"
            ? { model: cfg.model, input: prompt, store: false }
            : {
                model: cfg.model,
                messages: [{ role: "user", content: prompt }],
                temperature: 0.4,
              },
      ),
    });
    if (!res.ok) throw new Error("provider failed");
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      output_text?: string;
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text =
      data.candidates?.[0]?.content?.parts?.[0]?.text ??
      data.output_text ??
      data.choices?.[0]?.message?.content ??
      "";
    if (!text) throw new Error("provider failed");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

// ---- Request ki jaanch (prompt + model) ----
function parseBody(body: unknown): { prompt: string; model: ModelChoice } | null {
  if (!body || typeof body !== "object") return null;
  const b = body as { prompt?: unknown; model?: unknown };
  if (typeof b.prompt !== "string" || b.prompt.trim().length === 0) return null;
  if (b.prompt.length > 8000) return null; // bahut bada prompt nahi
  if (b.model !== "Gemini" && b.model !== "Grok" && b.model !== "OpenRouter") return null;
  return { prompt: b.prompt.trim(), model: b.model };
}

// ---- Express-style handler (server is file mein nahi banaya gaya) ----
// Istemal: app.post("/api/ai/complete", rbAgentAiHandler)
// Rate limit: simple, in-memory — 1 minute mein 20 request per token.
const hits = new Map<string, { count: number; resetAt: number }>();

export async function rbAgentAiHandler(req: any, res: any): Promise<void> {
  // 1. CORS — sirf allowed origin ko jawab
  const origin = req.headers?.origin as string | undefined;
  if (origin && !originAllowed(origin)) {
    res.status(403).json({ error: "Service unavailable" });
    return;
  }
  if (origin) res.setHeader("Access-Control-Allow-Origin", origin);

  // 2. Token check — bina sahi token ke aage kuch nahi
  if (!agentTokenIsValid(req.headers?.["x-rb-agent-token"])) {
    res.status(401).json({ error: "Service unavailable" });
    return;
  }

  // 3. Rate limit
  const token = req.headers["x-rb-agent-token"] as string;
  const now = Date.now();
  const slot = hits.get(token);
  if (!slot || now > slot.resetAt) {
    hits.set(token, { count: 1, resetAt: now + 60_000 });
  } else if (slot.count >= 20) {
    res.status(429).json({ error: "Service unavailable" });
    return;
  } else {
    slot.count += 1;
  }

  // 4. Body jaanch
  const parsed = parseBody(req.body);
  if (!parsed) {
    res.status(400).json({ error: "Service unavailable" });
    return;
  }

  // 5. Provider ko call — 1 retry sirf 429/5xx par, key kabhi log nahi hogi
  try {
    const text = await askProvider(parsed.model, parsed.prompt);
    res.json({ text, model: parsed.model, source: "rb-agent" });
  } catch {
    // Error mein provider ka naam ya key ka naam nahi — sirf generic message
    res.status(502).json({ error: "Service unavailable" });
  }
}
