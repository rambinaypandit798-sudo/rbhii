import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ALLOWED_MODEL_IDS } from "@/lib/models";

const msg = z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(20000) });

export const sendChat = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        model: z.string(),
        history: z.array(msg).max(200),
        message: z.string().min(1).max(20000),
        agent: z.string().max(80).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { GatewayError } = await import("@/lib/ai.server");
    const { orchestrate } = await import("@/lib/orchestrator.server");
    const model = ALLOWED_MODEL_IDS.includes(data.model) ? data.model : "google/gemini-3-flash-preview";
    try {
      return { ok: true as const, ...await orchestrate(model, data.history.slice(-30), data.message) };
    } catch (e) {
      const status = e instanceof GatewayError ? e.status : 500;
      return { ok: false as const, status, error: e instanceof Error ? e.message : "Something went wrong." };
    }
  });

export const listMemories = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("memories")
    .select("id, content, source, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  return data ?? [];
});

export const addMemory = createServerFn({ method: "POST" })
  .validator((d) => z.object({ content: z.string().min(1).max(4000) }).parse(d))
  .handler(async ({ data }) => {
    const { remember } = await import("@/lib/ai.server");
    return remember(data.content, "vault");
  });

export const updateMemory = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string().uuid(), content: z.string().min(1).max(4000) }).parse(d))
  .handler(async ({ data }) => {
    const { embed } = await import("@/lib/ai.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const v = await embed(data.content);
    const { error } = await supabaseAdmin
      .from("memories")
      .update({ content: data.content, embedding: v ? JSON.stringify(v) : null })
      .eq("id", data.id);
    if (error) throw new Error("Could not update the memory.");
    return { ok: true };
  });

export const deleteMemory = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("memories").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the memory.");
    return { ok: true };
  });

// Stable always-on address that serves the latest build, so the bot works without publishing.
export const PUBLISHED_ORIGIN = "https://project--051afe85-f8eb-4116-9054-9ee88f75f3be-dev.lovable.app";

export const telegramStatus = createServerFn({ method: "GET" }).handler(async () => {
  const token = process.env['TELEGRAM_BOT_TOKEN'];
  if (!token) return { configured: false as const };
  try {
  const res = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
  const info = (await res.json()) as { ok: boolean; result?: { url?: string; last_error_message?: string; pending_update_count?: number } };
  const me = (await (await fetch(`https://api.telegram.org/bot${token}/getMe`)).json()) as { result?: { username?: string } };
  return {
    configured: true as const,
    username: me.result?.username ?? null,
    webhookUrl: info.result?.url ?? "",
    lastError: info.result?.last_error_message ?? null,
    pending: info.result?.pending_update_count ?? 0,
  };
  } catch {
    return { configured: true as const, username: null, webhookUrl: "", lastError: "Telegram could not be reached.", pending: 0 };
  }
});

export const connectTelegram = createServerFn({ method: "POST" }).handler(async () => {
  const token = process.env['TELEGRAM_BOT_TOKEN'];
  const secret = process.env['TELEGRAM_WEBHOOK_SECRET'];
  if (!token || !secret) return { ok: false, error: "Telegram bot token is not saved yet." };
  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: `${PUBLISHED_ORIGIN}/api/public/telegram`,
      secret_token: secret,
      allowed_updates: ["message"],
      drop_pending_updates: true,
    }),
  });
  const j = (await res.json()) as { ok: boolean; description?: string };
  return { ok: j.ok, error: j.ok ? null : (j.description ?? "Telegram refused the connection.") };
});

export const getPrivateMode = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("app_settings").select("value").eq("key", "telegram_private_mode").maybeSingle();
  return { enabled: data?.value === true };
});

export const setPrivateMode = createServerFn({ method: "POST" })
  .validator((d) => z.object({ enabled: z.boolean(), code: z.string().min(1).max(100) }).parse(d))
  .handler(async ({ data }) => {
    const { verifySettingsCode } = await import("./telegram-admin.server");
    await verifySettingsCode(data.code);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("app_settings")
      .upsert({ key: "telegram_private_mode", value: data.enabled, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return { enabled: data.enabled };
  });

export const webSearch = createServerFn({ method: "POST" })
  .validator((d) => z.object({ query: z.string().min(1).max(500) }).parse(d))
  .handler(async ({ data }) => {
    const { createAgentTools } = await import("@/lib/agent-tools.server");
    const { cleanReply } = await import("@/lib/ai.server");
    try {
      const search = createAgentTools("google/gemini-3-flash-preview", data.query).research_web;
      if (!search?.execute) throw new Error("Search is unavailable.");
      const result = (await search.execute({ query: `Search the web and summarize current results with source site names: ${data.query}` }, { toolCallId: "web", messages: [] })) as { answer: string; sources: { title: string; url: string }[] };
      const links = result.sources.length ? `\n\nSources:\n${result.sources.map((s) => `• ${s.title}: ${s.url}`).join("\n")}` : "\n\nSources could not be verified for this answer.";
      return { ok: true as const, answer: cleanReply(result.answer) + links };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Search failed." };
    }
  });
