import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { newId } from "@/lib/agent-store";

export const Route = createFileRoute("/skills")({
  head: () => ({
    meta: [
      { title: "Skill Add — RB Agent" },
      { name: "description", content: "Teach RB Agent new skills and reusable instructions." },
      { property: "og:title", content: "Skill Add — RB Agent" },
      {
        property: "og:description",
        content: "Teach RB Agent new skills and reusable instructions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Skills,
});

type Skill = { id: string; name: string; instruction: string };
const KEY = "rb.skills";

function Skills() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [name, setName] = useState("");
  const [instruction, setInstruction] = useState("");

  useEffect(() => {
    try {
      setSkills(JSON.parse(window.localStorage.getItem(KEY) ?? "[]"));
    } catch {
      setSkills([]);
    }
  }, []);

  const persist = (next: Skill[]) => {
    setSkills(next);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  };

  const add = () => {
    if (!name.trim()) return;
    persist([...skills, { id: newId(), name: name.trim(), instruction: instruction.trim() }]);
    setName("");
    setInstruction("");
  };

  return (
    <AppShell title="Skill Add">
      <div className="glass-card mb-4 space-y-3 p-4">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Skill name"
          className="w-full rounded-xl border border-glass-border bg-white/70 px-3 py-2 text-sm outline-none"
        />
        <textarea
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          rows={3}
          placeholder="What should the agent do when this skill runs"
          className="w-full rounded-xl border border-glass-border bg-white/70 px-3 py-2 text-sm outline-none"
        />
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground"
        >
          <Plus className="size-4" />
          Add skill
        </button>
      </div>

      <div className="space-y-3">
        {skills.map((skill) => (
          <div key={skill.id} className="glass-card flex items-start gap-3 p-4">
            <Sparkles className="mt-0.5 size-5 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-medium">{skill.name}</p>
              <p className="text-xs text-muted-foreground">{skill.instruction}</p>
            </div>
            <button
              type="button"
              aria-label="Remove skill"
              onClick={() => persist(skills.filter((s) => s.id !== skill.id))}
            >
              <Trash2 className="size-4 text-muted-foreground" />
            </button>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
