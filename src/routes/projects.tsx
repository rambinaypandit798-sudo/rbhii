import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FolderGit2, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ApprovalPanel } from "@/components/ApprovalPanel";
import { store } from "@/lib/agent-store";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects — RB Agent" },
      { name: "description", content: "Browse the GitHub repositories connected to RB Agent." },
      { property: "og:title", content: "Projects — RB Agent" },
      {
        property: "og:description",
        content: "Browse the GitHub repositories connected to RB Agent.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Projects,
});

type Repo = { id: number; full_name: string; description: string | null; html_url: string };

function Projects() {
  const [token, setToken] = useState("");
  const [repos, setRepos] = useState<Repo[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => setToken(store.getSettings().githubToken), []);

  const load = async () => {
    if (!token) {
      setStatus("Add a GitHub token in Settings first.");
      return;
    }
    setLoading(true);
    setStatus("");
    try {
      const response = await fetch("https://api.github.com/user/repos?per_page=50&sort=updated", {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
      });
      if (!response.ok) {
        setStatus(`GitHub replied ${response.status}. Check the token permissions.`);
        setRepos([]);
        return;
      }
      setRepos((await response.json()) as Repo[]);
    } catch {
      setStatus("Could not reach GitHub. Check the connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell title="Projects">
      <ApprovalPanel />
      <div className="glass-card mb-4 flex items-center justify-between p-4">
        <div>
          <p className="text-sm font-medium">GitHub repositories</p>
          <p className="text-xs text-muted-foreground">
            {token ? "Token found in Settings" : "No token saved yet"}
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-60"
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          Sync
        </button>
      </div>

      {status ? <p className="mb-3 text-sm text-destructive">{status}</p> : null}

      <div className="space-y-3">
        {repos.map((repo) => (
          <a
            key={repo.id}
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="glass-card flex items-start gap-3 p-4"
          >
            <FolderGit2 className="mt-0.5 size-5 text-primary" />
            <span>
              <span className="block text-sm font-medium">{repo.full_name}</span>
              <span className="block text-xs text-muted-foreground">
                {repo.description ?? "No description"}
              </span>
            </span>
          </a>
        ))}
      </div>
    </AppShell>
  );
}
