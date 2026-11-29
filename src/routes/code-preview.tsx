import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CodeBlock } from "@/components/CodeBlock";

export const Route = createFileRoute("/code-preview")({
  head: () => ({
    meta: [
      { title: "Code Preview — RB Agent" },
      { name: "description", content: "Paste code and preview it with copy ready formatting." },
      { property: "og:title", content: "Code Preview — RB Agent" },
      {
        property: "og:description",
        content: "Paste code and preview it with copy ready formatting.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CodePreview,
});

const SAMPLE = `function greet(name) {
  return "Hello " + name;
}

console.log(greet("Ram"));`;

function CodePreview() {
  const [code, setCode] = useState(SAMPLE);
  const [language, setLanguage] = useState("javascript");

  return (
    <AppShell title="Code Preview">
      <div className="glass-card mb-4 space-y-3 p-4">
        <input
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
          placeholder="Language"
          className="w-full rounded-xl border border-glass-border bg-white/70 px-3 py-2 text-sm outline-none"
        />
        <textarea
          value={code}
          onChange={(event) => setCode(event.target.value)}
          rows={10}
          className="w-full rounded-xl border border-glass-border bg-white/70 px-3 py-2 font-mono text-[13px] outline-none"
        />
      </div>
      <CodeBlock code={code} language={language} />
    </AppShell>
  );
}
