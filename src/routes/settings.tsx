import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { Plus, Save, Send, Trash2 } from "lucide-react";
import { AdvancedTelegramSettings } from "@/components/AdvancedTelegramSettings";
import { AutomationSettingsPanel } from "@/components/settings-automation";
import { AppShell } from "@/components/AppShell";
import { DEFAULT_SETTINGS, GEMINI_MODELS, store, validModel, type AppSettings } from "@/lib/agent-store";
import {
  addMemory,
  connectTelegram,
  deleteMemory,
  listMemories,
  getPrivateMode,
  setPrivateMode,
  telegramStatus,
  updateMemory,
} from "@/lib/agent.functions";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — RB Agent" },
      { name: "description", content: "Model, Telegram, GitHub and the editable Memory Vault for RB Agent." },
      { property: "og:title", content: "Settings — RB Agent" },
      { property: "og:description", content: "Model, Telegram, GitHub and the editable Memory Vault for RB Agent." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

const field = "w-full rounded-xl border border-glass-border bg-white/70 px-3 py-2 text-sm outline-none";
type Mem = { id: string; content: string; source: string };
type TgStatus = Awaited<ReturnType<typeof telegramStatus>>;

function SettingsPage() {
  const [s, setS] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [memory, setMemory] = useState<Mem[]>([]);
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);
  const [tg, setTg] = useState<TgStatus | null>(null);
  const [tgMsg, setTgMsg] = useState("");

  const list = useServerFn(listMemories);
  const add = useServerFn(addMemory);
  const update = useServerFn(updateMemory);
  const remove = useServerFn(deleteMemory);
  const status = useServerFn(telegramStatus);
  const connect = useServerFn(connectTelegram);
  const getPriv = useServerFn(getPrivateMode);
  const [priv, setPriv] = useState(false);

  const refreshTg = useCallback(() => status().then(setTg).catch(() => setTg(null)), [status]);

  useEffect(() => {
    const local = store.getSettings();
    setS({ ...local, model: validModel(local.model) });
    list().then((rows) => setMemory(rows as Mem[])).catch(() => undefined);
    getPriv().then((r) => setPriv(r.enabled)).catch(() => undefined);
    void refreshTg();
  }, [list, refreshTg, getPriv]);

  const save = () => {
    store.saveSettings(s);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <AppShell title="Settings">
      <section className="glass-card mb-4 space-y-3 p-4">
        <p className="text-sm font-semibold">AI model and GitHub</p>
        <select value={s.model} onChange={(e) => setS({ ...s, model: e.target.value })} className={field}>
          {GEMINI_MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label} · {m.note}
            </option>
          ))}
        </select>
        <input type="password" placeholder="GitHub token" value={s.githubToken}
          onChange={(e) => setS({ ...s, githubToken: e.target.value })} className={field} />
        <input placeholder="GitHub repo (owner/name)" value={s.githubRepo}
          onChange={(e) => setS({ ...s, githubRepo: e.target.value })} className={field} />
        <button type="button" onClick={save}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground">
          <Save className="size-4" />
          {saved ? "Saved" : "Save settings"}
        </button>
      </section>

      <section className="glass-card mb-4 space-y-2 p-4">
        <p className="text-sm font-semibold">Telegram bot</p>
        {!tg ? (
          <p className="text-sm text-muted-foreground">Checking…</p>
        ) : !tg.configured ? (
          <p className="text-sm text-muted-foreground">Bot token not saved yet.</p>
        ) : (
          <div className="space-y-1 text-sm">
            <p>Bot: {tg.username ? `@${tg.username}` : "unknown"}</p>
            <p className="text-muted-foreground">{tg.webhookUrl ? "Connected and listening for messages" : "Not connected yet"}</p>
            {tg.lastError ? <p className="text-destructive">Last error: {tg.lastError}</p> : null}
          </div>
        )}
        <button type="button" disabled={!tg?.configured}
          onClick={async () => {
            setTgMsg("Connecting…");
            const r = await connect();
            setTgMsg(r.ok ? "Connected. Send your bot a message on Telegram." : (r.error ?? "Failed"));
            void refreshTg();
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-50">
          <Send className="size-4" />
          Connect bot
        </button>
        {tgMsg ? <p className="text-xs text-muted-foreground">{tgMsg}</p> : null}
        <AdvancedTelegramSettings privateMode={priv} onPrivateMode={setPriv} />
      </section>

      <AutomationSettingsPanel />

      <section className="glass-card space-y-3 p-4">
        <p className="text-sm font-semibold">Memory Vault</p>
        <p className="text-xs text-muted-foreground">RB Agent recalls these across every chat, here and on Telegram.</p>
        <div className="flex gap-2">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Something RB Agent should remember" className={field} />
          <button type="button" aria-label="Add memory"
            onClick={async () => {
              const text = draft.trim();
              if (!text) return;
              setDraft("");
              const row = await add({ data: { content: text } });
              setMemory((m) => [row as Mem, ...m]);
            }}
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Plus className="size-4" />
          </button>
        </div>
        {memory.map((m) => (
          <div key={m.id} className="flex items-center gap-2">
            <input defaultValue={m.content} className={field}
              onBlur={(e) => {
                const v = e.target.value.trim();
                if (v && v !== m.content) void update({ data: { id: m.id, content: v } });
              }} />
            <button type="button" aria-label="Delete memory"
              onClick={() => {
                setMemory((list) => list.filter((x) => x.id !== m.id));
                void remove({ data: { id: m.id } });
              }}>
              <Trash2 className="size-4 text-muted-foreground" />
            </button>
          </div>
        ))}
      </section>
    </AppShell>
  );
}
