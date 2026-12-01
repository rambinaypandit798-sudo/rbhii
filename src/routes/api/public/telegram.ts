import { createFileRoute } from "@tanstack/react-router";
import { timingSafeEqual } from "crypto";
import { z } from "zod";
import { canRunOwnerCommand, canUseTelegram, expandCommand } from "@/lib/telegram-settings";
import { parseDecision } from "@/lib/approval-gate";

type Update = { message?: { chat: { id: number }; text?: string; from?: { id?: number; first_name?: string } } };

const updateSchema = z.object({ update_id: z.number().int(), message: z.object({ chat: z.object({ id: z.number().int(), type: z.string().optional() }), text: z.string().max(20000).optional(), from: z.object({ id: z.number().int() }).optional() }).optional() });

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

async function send(token: string, chatId: number, text: string) {
  const chunks = text.match(/[\s\S]{1,4000}/g) ?? [""];
  for (const chunk of chunks) {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: chunk }),
    });
    const result = await response.json() as { ok: boolean; description?: string };
    if (!response.ok || !result.ok) throw new Error(result.description ?? `Telegram send failed (${response.status}).`);
  }
}

export const Route = createFileRoute("/api/public/telegram")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env['TELEGRAM_WEBHOOK_SECRET'];
        const token = process.env['TELEGRAM_BOT_TOKEN'];
        const header = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
        if (!secret || !token || !safeEqual(header, secret)) {
          return new Response("Unauthorized", { status: 401 });
        }

        const parsed = updateSchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Invalid update", { status: 400 });
        const update = parsed.data;
        const chatId = update.message?.chat.id;
        const text = update.message?.text?.trim();
        if (!chatId || !text) return new Response("ok");

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { orchestrate } = await import("@/lib/orchestrator.server");
        const { readTelegramSettings, issueSettingsCode } = await import("@/lib/telegram-admin.server");
        const { data: claimed, error: claimError } = await supabaseAdmin.rpc("claim_telegram_update", { p_update_id: update.update_id });
        if (claimError) return new Response("Could not accept update", { status: 503 });
        if (!claimed) {
          const { data: prior } = await supabaseAdmin.from('telegram_updates').select('state').eq('update_id', update.update_id).maybeSingle();
          return new Response(prior?.state === 'completed' ? 'ok' : 'Still processing', { status: prior?.state === 'completed' ? 200 : 503 });
        }
        try {
          const { data: prior } = await supabaseAdmin.from('telegram_updates').select('reply').eq('update_id', update.update_id).single();
          let reply = prior?.reply;
          if (!reply) {
            const { data: mode, error: modeError } = await supabaseAdmin.from('app_settings').select('value').eq('key', 'telegram_private_mode').maybeSingle();
            if (modeError) throw new Error('Could not verify private mode.');
            if (!canUseTelegram(mode?.value === true, update.message?.from?.id)) reply = 'Access Denied';
            else if (!canRunOwnerCommand(text, update.message?.from?.id, update.message?.chat.type)) reply = 'Access Denied';
            else if (text === '/settings') {
              reply = `Your Advanced Telegram Settings access code (expires in 15 minutes):\n${await issueSettingsCode()}\nEnter this code in the RB Agent settings panel.`;
            } else if (parseDecision(text)) {
              const decision = parseDecision(text)!;
              const { decideApproval } = await import('@/lib/approvals.server');
              reply = (await decideApproval(decision.id, decision.approve)).message;
            } else if (text.startsWith('/build')) {
              const [, repo, branch] = text.split(/\s+/);
              const { requestApkBuild } = await import('@/lib/approvals.server');
              try { await requestApkBuild(repo ?? '', branch ?? 'main'); reply = 'Plan aur diff bhej diya hai. /approve ke baad hi build chalega.'; }
              catch (error) { reply = error instanceof Error ? error.message : 'Could not prepare the build.'; }
            } else if (text === '/projects') {
              const { listProjects } = await import('@/lib/projects.server');
              const rows = await listProjects();
              reply = rows.length ? rows.map(p => `• ${p.name} (${p.status})${p.repo ? ` — ${p.repo}` : ''}`).join('\n') : 'No projects saved yet.';
            } else if (text.startsWith('/status')) {
              const { projectStatus } = await import('@/lib/projects.server');
              const status = await projectStatus(text.replace(/^\/status(@\w+)?\s*/, ''));
              reply = status ? `${status.name}: ${status.status}${status.repo ? `\nRepo: ${status.repo}` : ''}\n${status.tasks.map(t => `• ${t.done ? '[done]' : '[open]'} ${t.title}`).join('\n') || 'No tasks.'}` : 'Project not found.';
            } else {
              const settings = await readTelegramSettings();
              if (text === '/start') reply = settings.greeting;
              else {
                await fetch(`https://api.telegram.org/bot${token}/sendChatAction`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, action: 'typing' }) }).catch(() => undefined);
                const { data: past, error: historyError } = await supabaseAdmin.from('telegram_messages').select('role, content').eq('chat_id', chatId).order('created_at', { ascending: false }).limit(30);
                if (historyError) throw new Error('Could not load conversation.');
                const history = (past ?? []).reverse().map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }));
                try { reply = (await orchestrate('google/gemini-3-flash-preview', history, expandCommand(text, settings), settings)).reply; }
                catch (error) { reply = error instanceof Error ? error.message : 'The AI task failed.'; }
                await supabaseAdmin.from('telegram_messages').insert([{ chat_id: chatId, role: 'user', content: text }, { chat_id: chatId, role: 'assistant', content: reply }]);
              }
            }
            const { error: savedError } = await supabaseAdmin.from('telegram_updates').update({ reply }).eq('update_id', update.update_id);
            if (savedError) throw new Error('Could not save reply.');
          }
          if (!reply) throw new Error('No reply available.');
          const chunks = reply.match(/[\s\S]{1,4000}/g) ?? [];
          const { data: delivery } = await supabaseAdmin.from('telegram_updates').select('sent_chunks').eq('update_id', update.update_id).single();
          for (let index = delivery?.sent_chunks ?? 0; index < chunks.length; index++) {
            const chunk = chunks[index];
            if (!chunk) continue;
            await send(token, chatId, chunk);
            const { error } = await supabaseAdmin.from('telegram_updates').update({ sent_chunks: index + 1 }).eq('update_id', update.update_id);
            if (error) throw new Error('Could not save delivery progress.');
          }
          const { error } = await supabaseAdmin.from('telegram_updates').update({ state: 'completed', lease_until: null }).eq('update_id', update.update_id);
          if (error) throw new Error('Could not complete delivery.');
          return new Response('ok');
        } catch {
          await supabaseAdmin.from('telegram_updates').update({ lease_until: null }).eq('update_id', update.update_id);
          return new Response('Delivery could not finish', { status: 503 });
        }
      },
    },
  },
});
