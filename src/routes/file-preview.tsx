import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Upload } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CodeBlock } from "@/components/CodeBlock";

export const Route = createFileRoute("/file-preview")({
  head: () => ({
    meta: [
      { title: "File Preview — RB Agent" },
      { name: "description", content: "Open text, code and image files and preview them safely." },
      { property: "og:title", content: "File Preview — RB Agent" },
      {
        property: "og:description",
        content: "Open text, code and image files and preview them safely.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FilePreview,
});

function FilePreview() {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState("");

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    setName(file.name);
    setText("");
    setImage("");
    if (file.type.startsWith("image/")) {
      setImage(URL.createObjectURL(file));
      return;
    }
    setText(await file.text());
  };

  return (
    <AppShell title="File Preview">
      <label className="glass-card flex cursor-pointer items-center gap-3 p-5">
        <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Upload className="size-4.5" />
        </span>
        <span>
          <span className="block text-sm font-medium">Choose a file</span>
          <span className="block text-xs text-muted-foreground">
            Text, code and images are supported
          </span>
        </span>
        <input
          type="file"
          className="hidden"
          onChange={(event) => onPick(event.target.files?.[0])}
        />
      </label>

      {name ? <p className="mt-4 text-sm text-muted-foreground">{name}</p> : null}
      {image ? (
        <img src={image} alt={name} className="glass-card mt-3 w-full object-contain p-2" />
      ) : null}
      {text ? (
        <div className="mt-3">
          <CodeBlock code={text.slice(0, 20000)} language={name.split(".").pop() ?? "text"} />
        </div>
      ) : null}
    </AppShell>
  );
}
