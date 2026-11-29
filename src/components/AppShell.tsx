import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Bot,
  Code2,
  FileText,
  FolderGit2,
  Globe,
  Home,
  Menu,
  MessagesSquare,
  Settings,
  Sparkles,
  X,
} from "lucide-react";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/chats", label: "Chats", icon: MessagesSquare },
  { to: "/projects", label: "Projects", icon: FolderGit2 },
  { to: "/skills", label: "Skill Add", icon: Sparkles },
  { to: "/web-preview", label: "Web Preview", icon: Globe },
  { to: "/code-preview", label: "Code Preview", icon: Code2 },
  { to: "/file-preview", label: "File Preview", icon: FileText },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children, title }: { children: ReactNode; title: string }) {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen">
      <header className="glass-bar sticky top-0 z-40 flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="rounded-xl border border-glass-border bg-glass p-2 text-foreground transition-colors hover:bg-white/80"
        >
          <Menu className="size-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Bot className="size-4" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">RB Agent</p>
            <p className="text-xs text-muted-foreground">{title}</p>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-slate-900/25 backdrop-blur-sm"
          />
          <nav className="glass-bar absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col gap-1 p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-base font-semibold">Menu</p>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 hover:bg-white/70"
              >
                <X className="size-5" />
              </button>
            </div>
            {NAV.map(({ to, label, icon: Icon }) => {
              const active = path === to;
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-white/70"
                  }`}
                >
                  <Icon className="size-4.5" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      ) : null}

      <main className="mx-auto w-full max-w-3xl px-4 py-5">{children}</main>
    </div>
  );
}
