import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ExternalLink, RotateCw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { toBrowsableUrl } from "@/lib/answer-source";
import { useServerFn } from "@tanstack/react-start";
import { webSearch } from "@/lib/agent.functions";
import { AgentText } from "@/components/CodeBlock";

export const Route = createFileRoute("/web-preview")({
  head: () => ({
    meta: [
      { title: "Web Preview — RB Agent" },
      { name: "description", content: "Open and browse any web page live inside RB Agent." },
      { property: "og:title", content: "Web Preview — RB Agent" },
      { property: "og:description", content: "Open and browse any web page live inside RB Agent." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WebPreview,
});

const normalize = toBrowsableUrl;

function WebPreview() {
  const [url, setUrl] = useState("https://example.com");
  const [src, setSrc] = useState("https://example.com");
  const [key, setKey] = useState(0);
  const [result, setResult] = useState<{ query: string; text: string } | null>(null);
  const [searching, setSearching] = useState(false);
  const search = useServerFn(webSearch);

  const load = async () => {
    const next = normalize(url);
    if (!next) return;
    if (next.startsWith("https://html.duckduckgo.com/")) {
      const query = url.trim();
      setSearching(true);
      setResult({ query, text: "" });
      try {
        const res = await search({ data: { query } });
        setResult({ query, text: res.ok ? res.answer : `Search failed. ${res.error}` });
      } catch {
        setResult({ query, text: "Search failed. Please try again." });
      } finally {
        setSearching(false);
      }
      return;
    }
    setResult(null);
    setUrl(next);
    setSrc(next);
    setKey((k) => k + 1);
  };

  return (
    <AppShell title="Web Preview">
      <div className="glass-card mb-4 flex items-center gap-2 p-2.5">
        <input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && load()}
          placeholder="Website address or search words"
          className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"
        />
        <button
          type="button"
          onClick={load}
          className="rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          Go
        </button>
        <button
          type="button"
          onClick={() => setKey((k) => k + 1)}
          aria-label="Reload page"
          className="rounded-xl border border-glass-border bg-white/70 p-2"
        >
          <RotateCw className="size-4" />
        </button>
      </div>

      {result ? (
        <div className="glass-card space-y-3 p-4">
          <p className="text-xs font-medium text-muted-foreground">🌐 Live web search: {result.query}</p>
          {searching ? <p className="text-sm text-muted-foreground">Searching the internet…</p> : <AgentText text={result.text} />}
          <a href={`https://www.google.com/search?q=${encodeURIComponent(result.query)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-primary">
            <ExternalLink className="size-4" />
            Open full results in Google
          </a>
        </div>
      ) : null}

      <div className={result ? "hidden" : "glass-card overflow-hidden"}>
        <iframe
          key={key}
          src={src}
          title="Web preview"
          className="h-[70vh] w-full bg-white"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>

      {result ? null : <a
        href={src}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex items-center gap-2 text-sm text-primary"
      >
        <ExternalLink className="size-4" />
        Open in a new tab if the site blocks embedding
      </a>}
    </AppShell>
  );
}
