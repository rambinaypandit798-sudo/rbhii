import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Bot, ChevronDown, SendHorizonal } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { AgentWorkspace } from "@/components/AgentWorkspace";
import { AgentText } from "@/components/CodeBlock";
import { GEMINI_MODELS, newId, store, validModel, type ChatMessage } from "@/lib/agent-store";
import { DEFAULT_MODEL } from "@/lib/models";
import { useServerFn } from "@tanstack/react-start";
import { sendChat } from "@/lib/agent.functions";
import { answerSources } from "@/lib/answer-source";
import { deviceActionFrom, runDeviceAction } from "@/lib/device-bridge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RB Agent — Personal AI assistant and automation hub" },
      {
        name: "description",
        content:
          "RB Agent is a personal AI assistant with five specialist sub-agents for research, memory, previews, automation and coding.",
      },
      { property: "og:title", content: "RB Agent — Personal AI assistant and automation hub" },
      {
        property: "og:description",
        content:
          "Chat, live voice, previews and automation in one frosted glass workspace powered by five specialist agents.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [workspace, setWorkspace] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(store.getChat());
    setModel(validModel(store.getSettings().model));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const chooseModel = (id: string) => {
    setModel(id);
    store.saveSettings({ ...store.getSettings(), model: id });
    setPickerOpen(false);
  };

  const chat = useServerFn(sendChat);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const mine: ChatMessage = { id: newId(), role: "user", text, createdAt: Date.now() };
    const withMine = [...messages, mine];
    setMessages(withMine);
    setInput("");
    setBusy(true);
    try {
      const res = await chat({
        data: {
          model,
          message: text,
          history: messages.slice(-30).map((m) => ({
            role: m.role === "user" ? ("user" as const) : ("assistant" as const),
            content: m.text,
          })),
        },
      });
      const reply: ChatMessage = {
        id: newId(),
        role: "agent",
        text: res.ok ? res.reply : `Sorry, I could not reply. ${res.error}`,
        createdAt: Date.now(),
        ...(res.ok ? { tools: res.operations.map((o) => o.name) } : {}),
      };
      const next = [...withMine, reply];
      setMessages(next);
      store.saveChat(next);
      const action = res.ok ? deviceActionFrom(res.operations) : null;
      if (action) {
        const status: ChatMessage = { id: newId(), role: "agent", text: await runDeviceAction(action), createdAt: Date.now() };
        const withStatus = [...next, status];
        setMessages(withStatus);
        store.saveChat(withStatus);
      }
    } catch {
      const next = [...withMine, { id: newId(), role: "agent" as const, text: "Sorry, the connection failed. Please try again.", createdAt: Date.now() }];
      setMessages(next);
      store.saveChat(next);
    } finally {
      setBusy(false);
    }
  };

  const activeModel = GEMINI_MODELS.find((m) => m.id === model) ?? { label: "Gemini", id: DEFAULT_MODEL };

  return (
    <AppShell title="Home">
      <div className="space-y-4 pb-56">
        {messages.length === 0 ? (
          <div className="glass-card p-6 text-center">
            <p className="text-lg font-semibold">Good to see you, Ram</p>
            <p className="mt-1 text-sm text-muted-foreground">
              RB Agent is ready.
            </p>
          </div>
        ) : null}

        {messages.map((message) => (
          <div
            key={message.id}
            className={
              message.role === "user"
                ? "ml-auto max-w-[85%] rounded-2xl bg-primary px-4 py-3 text-[15px] text-primary-foreground"
                : "glass-card max-w-[92%] px-4 py-3"
            }
          >
            {message.role === "agent" ? (
              <>
                {message.tools ? (
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {answerSources(message.tools).map((s) => (
                      <span key={s.label} className="rounded-full border border-glass-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground">
                        {s.kind === "web" ? "🌐 " : s.kind === "ai" ? "✦ " : "• "}{s.label}
                      </span>
                    ))}
                  </div>
                ) : null}
                <AgentText text={message.text} />
              </>
            ) : message.text}
          </div>
        ))}
        {busy ? <div className="glass-card w-fit px-4 py-3 text-sm text-muted-foreground">RB Agent is thinking…</div> : null}
        <div ref={endRef} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30">
        <div className="mx-auto w-full max-w-3xl px-4 pb-5">
          <div className="mb-4 flex justify-center">
            <button
              type="button"
              onClick={() => setWorkspace(true)}
              className="pulse-ring flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl"
              aria-label="Open RB Agent workspace"
            >
              <Bot className="size-7" />
            </button>
          </div>

          <div className="glass-bar rounded-3xl p-2.5">
            {pickerOpen ? (
              <div className="mb-2 max-h-64 overflow-y-auto rounded-2xl border border-glass-border bg-white/85 p-1.5">
                {GEMINI_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => chooseModel(m.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm ${
                      m.id === model ? "bg-primary text-primary-foreground" : "hover:bg-white"
                    }`}
                  >
                    <span>
                      <span className="block font-medium">{m.label}</span>
                      <span className="block text-xs opacity-70">{m.note}</span>
                    </span>
                    <span className="text-xs opacity-70">{m.tier}</span>
                  </button>
                ))}
              </div>
            ) : null}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                className="flex shrink-0 items-center gap-1 rounded-full border border-glass-border bg-white/80 px-3 py-2 text-xs font-medium"
              >
                {activeModel.label}
                <ChevronDown className="size-3.5" />
              </button>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && send()}
                placeholder="Message RB Agent"
                className="min-w-0 flex-1 bg-transparent px-2 text-[15px] outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={send}
                aria-label="Send message"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
              >
                <SendHorizonal className="size-4.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {workspace ? <AgentWorkspace onClose={() => setWorkspace(false)} /> : null}
    </AppShell>
  );
}
