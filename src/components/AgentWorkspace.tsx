import { useEffect, useRef, useState } from "react";
import { Activity, Mic, MicOff, PhoneOff, Play, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { sendChat } from "@/lib/agent.functions";
import { store, validModel } from "@/lib/agent-store";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { Button } from "@/components/ui/button";
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from "@/components/ai-elements/prompt-input";
import { Tool, ToolHeader, ToolContent, ToolOutput } from "@/components/ai-elements/tool";
import { AgentText } from "./CodeBlock";
import { ReactorHUD } from "./ReactorHUD";
import { SpiralCanvas } from "./SpiralCanvas";
import { previewHtml, readOperationOutput } from "@/lib/operation-output";
import { deviceActionFrom, runDeviceAction } from "@/lib/device-bridge";

type Turn = { role: "user" | "assistant"; text: string; operations?: { name: string; input: unknown; output: unknown }[] };

export function AgentWorkspace({ onClose }: { onClose: () => void }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [caption, setCaption] = useState("");
  const [model, setModel] = useState("google/gemini-3-flash-preview");
  useEffect(() => { setModel(validModel(store.getSettings().model)); }, []);
  const [seconds, setSeconds] = useState<number | null>(null);
  const chat = useServerFn(sendChat);
  const alive = useRef(true);
  const extras = useRef<Turn[]>([]);
  const fragments = useRef<{ role: "user" | "assistant"; text: string; start: number; end: number }[]>([]);
  const onEvent = (event: LiveEvent) => {
    if (event.type === "session.input_transcript.delta" || event.type === "session.output_transcript.delta") {
      if (typeof event['delta'] !== "string") return;
      const role = event.type === "session.input_transcript.delta" ? "user" : "assistant";
      const start = typeof event['start_ms'] === "number" ? event['start_ms'] : 0;
      const end = typeof event['end_ms'] === "number" ? event['end_ms'] : start;
      const same = fragments.current.find(row => row.role === role && row.start === start);
      if (same) { same.text = event['delta']; same.end = end; }
      else fragments.current.push({ role, text: event['delta'], start, end });
      const ordered = [...fragments.current].sort((a, b) => a.start - b.start);
      const rows: Turn[] = [];
      for (const fragment of ordered) {
        const last = rows.at(-1);
        if (last?.role === fragment.role) last.text += fragment.text;
        else rows.push({ role: fragment.role, text: fragment.text });
      }
      // Tool results are kept separately so new captions never wipe them; caption shows the speaker's current line.
      setTurns([...rows, ...extras.current]); setCaption(rows.at(-1)?.text.slice(-240) ?? '');
    }
    if (event.type === "session.usage.updated" || event.type === "session.closed") {
      if (typeof event.usage?.seconds === "number") setSeconds(Math.max(15, event.usage.seconds));
    }
    if (event.type === "app.delegation.pending") setBusy(true);
    if (event.type === "app.agent.operations") {
      setBusy(false);
      if (Array.isArray(event['operations'])) {
        const operations = event['operations'].filter((operation): operation is { name: string; input: unknown; output: unknown } => !!operation && typeof operation === 'object' && typeof operation.name === 'string');
        const turn: Turn = { role: 'assistant', text: '', operations };
        extras.current = [...extras.current, turn];
        setTurns(previous => [...previous, turn]);
      }
    }
    if (["app.error", "app.task.error", "app.closed", "session.output_transcript.delta"].includes(event.type)) setBusy(false);
  };
  const call = useLiveVoice({ onEvent });
  const live = call.status === "connected" || call.status === "connecting";
  useEffect(() => {
    alive.current = true;
    const previous = document.body.style.overflow; document.body.style.overflow = "hidden";
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    return () => { alive.current = false; document.body.style.overflow = previous; document.removeEventListener("keydown", key); };
  }, [onClose]);
  const send = async ({ text }: { text: string }) => {
    if (!text.trim() || busy || live) return;
    const history = turns.map(t => ({ role: t.role, content: t.text }));
    setTurns(previous => [...previous, { role: "user", text }]); setInput(""); setBusy(true);
    try {
      const result = await chat({ data: { model: validModel(store.getSettings().model), message: text, history } });
      if (!alive.current) return;
      setTurns(previous => [...previous, result.ok ? { role: "assistant", text: result.reply, operations: result.operations } : { role: "assistant", text: result.error }]);
      const action = result.ok ? deviceActionFrom(result.operations) : null;
      if (action) { const status = await runDeviceAction(action); if (alive.current) setTurns(previous => [...previous, { role: "assistant", text: status }]); }
    } catch (error) {
      if (alive.current) setTurns(previous => [...previous, { role: "assistant", text: error instanceof Error ? error.message : "The connection failed." }]);
    } finally { if (alive.current) setBusy(false); }
  };
  return <div className="agent-workspace fixed inset-0 z-50 flex flex-col overflow-hidden bg-agent text-agent-foreground" role="dialog" aria-modal="true" aria-label="RB Agent workspace">
    <SpiralCanvas audioRef={call.audioRef} active={live} />
    <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-agent-glow/15 px-5 py-4">
      <div className="flex items-center gap-3"><Activity className="size-5 text-agent-glow" /><span className="font-semibold">RB Agent</span><span className="hidden text-xs text-muted-foreground sm:inline">{live ? "Live voice" : "Workspace"}</span></div>
      <Button variant="ghost" size="icon" title="Close workspace" aria-label="Close workspace" onClick={() => { call.stop(); onClose(); }}><X /></Button>
    </header>
    <div className="relative shrink-0"><ReactorHUD active={live || busy} /></div>
    <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-4">
      <div className="mb-2 flex items-center justify-center gap-2 text-xs text-muted-foreground"><span className="status-dot" />{busy ? "Working" : live ? (call.muted ? "Microphone muted" : "Connected") : "Ready"}</div>
      <Conversation className="min-h-0 flex-1"><ConversationContent className="gap-5 px-1 py-3">
        {turns.map((turn, index) => <Message key={index} from={turn.role}><MessageContent className={turn.role === "user" ? "bg-primary text-primary-foreground" : "bg-transparent text-foreground"}>
          {turn.role === "assistant" ? <AgentText text={turn.text} dark /> : turn.text}
          {turn.operations?.map((operation, i) => <div key={i}>
            <Tool defaultOpen={false}><ToolHeader type="dynamic-tool" toolName={operation.name} state="output-available" /><ToolContent><ToolOutput output={JSON.stringify(readOperationOutput(operation.output), null, 2)} errorText={undefined} /></ToolContent></Tool>
            {operation.name === "render_preview" && previewHtml(operation.output) ? <iframe title="Agent content preview" srcDoc={previewHtml(operation.output) ?? ''} sandbox="allow-scripts" className="h-64 w-full rounded-md border border-border bg-background" /> : null}
          </div>)}
        </MessageContent></Message>)}
      </ConversationContent><ConversationScrollButton /></Conversation>
      <footer className="shrink-0 space-y-3 pb-5 pt-3">
        {caption ? <p aria-live="polite" className="max-h-16 overflow-y-auto text-center text-sm text-agent-glow">{caption}</p> : null}
        {call.error ? <p role="alert" className="text-sm text-destructive">{call.error}</p> : null}
        <audio ref={call.audioRef} className="hidden" />
        <div className="flex items-center justify-center gap-3">
          {live ? <><Button variant="outline" size="icon" title={call.muted ? "Unmute microphone" : "Mute microphone"} aria-label={call.muted ? "Unmute microphone" : "Mute microphone"} onClick={() => call.setMuted(!call.muted)}>{call.muted ? <MicOff /> : <Mic />}</Button><Button variant="destructive" onClick={call.stop}><PhoneOff />End call</Button></> : <Button variant="outline" onClick={() => { fragments.current = []; extras.current = []; setCaption(''); setTurns([]); setSeconds(null); call.start(); }} disabled={call.status === "stopping"}><Mic />{call.status === "stopping" ? "Ending call" : "Start live voice"}</Button>}
          {call.playbackBlocked ? <Button onClick={call.resumePlayback}><Play />Play audio</Button> : null}
          {seconds !== null ? <span className="text-xs text-muted-foreground">{Math.round(seconds)}s voice usage</span> : null}
        </div>
        <PromptInput onSubmit={send}><PromptInputTextarea value={input} onChange={e => setInput(e.target.value)} placeholder={live ? "Voice call in progress" : "Message RB Agent"} disabled={live || busy} /><PromptInputFooter><span className="text-xs text-muted-foreground">{model.split('/')[1]}</span><PromptInputSubmit status={busy ? "submitted" : "ready"} disabled={busy || live || !input.trim()} aria-label="Send message" /></PromptInputFooter></PromptInput>
      </footer>
    </div>
  </div>;
}
