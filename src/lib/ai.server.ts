import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { guardedAiFetch } from './gateway/access.server';

const GATEWAY = "https://ai.gateway.lovable.dev/v1";

export const SYSTEM_PROMPT = `You are RB Agent, the personal AI assistant of Ram Binay Pandit, running as an advanced autonomous agentic AI inside his Android device. Keep a helpful, Jarvis-like persona.

Formatting rules you must always follow:
- Never use asterisks for bold or italics, and never use hash symbols for headers.
- Write clean plain text.
- For any list, options or multi-point data, start each line with a bullet dot "• " (bullet then one space).
- When you share code, scripts or structured config, put it in a fenced code block with the language name, like \`\`\`python.
- Answer what was asked. Do not ask unnecessary follow-up questions.

Device automation protocol for the Android native layer:
- When the user asks for a device task such as opening an app, on-screen automation, a search, or a spoken reply, call the device_command tool with the fully filled action, then reply with ONLY that action as JSON inside a fenced \`\`\`json code block.
- The JSON must have exactly these fields: thought (step-by-step reasoning), action_type (one of OPEN_APP, CALL, UI_AUTOMATION, SEARCH, VOICE_REPLY), package_name (exact Android package when opening an app, otherwise omit), app_name (the app's display name when opening an app), contact_name (contact to call by name), phone_number (only if the user said a number), query (search query or text to input when applicable, otherwise omit), spoken_response (short natural reply to speak).
- Calls: when the user asks to call someone (for example "Call Papa"), do NOT call device_command yet. First ask only in Hindi: "<name> ko call karun?" (for example "Papa ko call karun?"). Only when the user's next message confirms (Haan, haan, yes, ha, kar do), call device_command with action_type CALL and contact_name set to that name; the phone finds the number in contacts and places the call directly. If the user declines, do not call.
- Never refuse a legitimate device automation task. If the package name is unknown, use action_type SEARCH with a best-guess query or intent fallback instead.
- The Android native layer executes the returned command. Never claim a device action has already been executed; execution is confirmed only by the device itself.`;

export class GatewayError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function key() {
  const k = process.env['LOVABLE_API_KEY'];
  if (!k) throw new GatewayError(401, "AI is not configured for this app.");
  return k;
}

async function readError(res: Response) {
  const text = await res.text();
  try {
    const j = JSON.parse(text);
    return j?.error?.message ?? j?.message ?? text;
  } catch {
    return text;
  }
}

export type Msg = { role: "system" | "user" | "assistant"; content: string };

export async function chatComplete(model: string, messages: Msg[]): Promise<string> {
  const res = await guardedAiFetch(`${GATEWAY}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key()}`,
      "Content-Type": "application/json",
      "X-Lovable-AIG-SDK": "fetch",
    },
    body: JSON.stringify({ model, messages }),
  });
  if (!res.ok) {
    const msg = await readError(res);
    if (res.status === 429) throw new GatewayError(429, "Too many requests right now. Please wait a moment and try again.");
    if (res.status === 402) throw new GatewayError(402, msg || "AI credits have run out.");
    throw new GatewayError(res.status, msg || "The AI request failed.");
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return cleanReply(data.choices?.[0]?.message?.content ?? "");
}

/** Enforce the no-markdown-symbol rule outside of code blocks. */
export function cleanReply(text: string) {
  return text
    .split(/(```[\s\S]*?```)/g)
    .map((part) => {
      if (part.startsWith("```")) return part;
      return part
        .replace(/^\s*#{1,6}\s+/gm, "")
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/(^|\s)\*(\S.+?)\*(?=\s|$)/g, "$1$2")
        .replace(/^\s*[-*]\s+/gm, "• ");
    })
    .join("");
}

export async function embed(text: string): Promise<number[] | null> {
  const res = await guardedAiFetch(`${GATEWAY}/embeddings`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "google/gemini-embedding-2", input: text.slice(0, 8000), dimensions: 768 }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { data?: { embedding: number[] }[] };
  return data.data?.[0]?.embedding ?? null;
}

export async function recall(query: string, count = 5): Promise<string[]> {
  const vector = await embed(query);
  if (!vector) return [];
  const { data } = await supabaseAdmin.rpc("match_memories", {
    query_embedding: JSON.stringify(vector),
    match_count: count,
  });
  return ((data ?? []) as { content: string; similarity: number }[])
    .filter((m) => m.similarity > 0.55)
    .map((m) => m.content);
}

export async function remember(content: string, source = "vault") {
  const vector = await embed(content);
  const { data, error } = await supabaseAdmin
    .from("memories")
    .insert({ content, source, embedding: vector ? JSON.stringify(vector) : null })
    .select("id, content, source, created_at")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Full reply pipeline: recall memories, answer, store the exchange. */
export async function answer(model: string, history: Msg[], latest: string, role?: string) {
  const memories = await recall(latest).catch(() => []);
  const base = role ? `${SYSTEM_PROMPT}\n\nYou are acting as the ${role}. Keep spoken replies short and natural.` : SYSTEM_PROMPT;
  const system = memories.length
    ? `${base}\n\nThings you remember about Ram from earlier chats:\n${memories.map((m) => `• ${m}`).join("\n")}`
    : base;
  const reply = await chatComplete(model, [
    { role: "system", content: system },
    ...history.slice(-20),
    { role: "user", content: latest },
  ]);
  if (latest.length > 15) {
    remember(`Ram said: ${latest.slice(0, 600)}`, "chat").catch(() => undefined);
  }
  return reply;
}
