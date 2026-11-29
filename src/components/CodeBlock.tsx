import { MessageResponse } from "@/components/ai-elements/message";
import { CodeBlock as HighlightedCode, CodeBlockHeader, CodeBlockTitle, CodeBlockCopyButton } from "@/components/ai-elements/code-block";
import type { BundledLanguage } from "shiki";

type Props = { code: string; language?: string; dark?: boolean };

export function CodeBlock({ code, language = "text" }: Props) {
  return <HighlightedCode code={code} language={language as BundledLanguage}><CodeBlockHeader><CodeBlockTitle>{language}</CodeBlockTitle><CodeBlockCopyButton /></CodeBlockHeader></HighlightedCode>;
}

/**
 * Renders agent text. Fenced blocks become code blocks with copy buttons,
 * plain text keeps clean bullet dots and never shows markdown symbols.
 */
export function AgentText({ text, dark = false }: { text: string; dark?: boolean }) {
  const parts = text.split(/```/g);
  return (
    <div className="space-y-3">
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          const newline = part.indexOf("\n");
          const language = newline > 0 ? part.slice(0, newline).trim() : "text";
          const code = newline > 0 ? part.slice(newline + 1) : part;
          return (
            <CodeBlock key={index} code={code.replace(/\s+$/, "")} language={language || "text"} dark={dark} />
          );
        }
        const clean = part.replace(/[*#`]/g, "").trimEnd();
        if (!clean.trim()) return null;
        return (
          <MessageResponse key={index} className="whitespace-pre-wrap text-[15px] leading-relaxed">{clean}</MessageResponse>
        );
      })}
    </div>
  );
}
