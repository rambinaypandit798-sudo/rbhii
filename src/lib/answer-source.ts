/** Summarizes which capability produced an agent answer, from the tool names it used. */
export type AnswerSource = { kind: "ai" | "web" | "memory" | "device" | "preview" | "github"; label: string };

const LABELS: Record<string, AnswerSource> = {
  research_web: { kind: "web", label: "Live web search" },
  recall_notes: { kind: "memory", label: "Memory recalled" },
  save_note: { kind: "memory", label: "Saved to memory" },
  device_command: { kind: "device", label: "Device action" },
  render_preview: { kind: "preview", label: "Preview prepared" },
  github_read_file: { kind: "github", label: "GitHub file read" },
};

export function answerSources(toolNames: string[]): AnswerSource[] {
  const seen = new Map<string, AnswerSource>();
  for (const name of toolNames) {
    const source = LABELS[name];
    if (source) seen.set(source.label, source);
  }
  return seen.size ? [...seen.values()] : [{ kind: "ai", label: "Direct AI answer" }];
}

/** Turns Web Preview input into a URL; plain words become a search. */
export function toBrowsableUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (!/\s/.test(trimmed) && /^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(trimmed)) return `https://${trimmed}`;
  return `https://html.duckduckgo.com/html/?q=${encodeURIComponent(trimmed)}`;
}
