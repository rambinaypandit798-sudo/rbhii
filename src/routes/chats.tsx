import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { store, type ChatMessage } from "@/lib/agent-store";

export const Route = createFileRoute("/chats")({
  head: () => ({
    meta: [
      { title: "Chats — RB Agent" },
      { name: "description", content: "Every saved conversation with RB Agent in one place." },
      { property: "og:title", content: "Chats — RB Agent" },
      {
        property: "og:description",
        content: "Every saved conversation with RB Agent in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Chats,
});

function Chats() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => setMessages(store.getChat()), []);

  const clear = () => {
    store.saveChat([]);
    setMessages([]);
  };

  return (
    <AppShell title="Chats">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{messages.length} saved messages</p>
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-2 rounded-xl border border-glass-border bg-white/70 px-3 py-2 text-sm"
        >
          <Trash2 className="size-4" />
          Clear
        </button>
      </div>

      {messages.length === 0 ? (
        <div className="glass-card p-6 text-center text-sm text-muted-foreground">
          No conversations yet.{" "}
          <Link to="/" className="text-primary">
            Start one on Home
          </Link>
          .
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((message) => (
            <div key={message.id} className="glass-card p-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {message.role === "user" ? "You" : "RB Agent"}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{message.text}</p>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
