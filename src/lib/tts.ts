/**
 * Speech helper with true pause/resume.
 *
 * The browser's speechSynthesis.pause()/resume() is unreliable on mobile and on
 * Chromium it often restarts the utterance. We therefore split the text into
 * word chunks, track the exact character offset reached via the `boundary`
 * event, and resume by re-speaking only the remaining text from that offset.
 */

export type SpeechState = "idle" | "speaking" | "paused";

type Listener = (state: SpeechState, spoken: string) => void;

class SpeechController {
  private text = "";
  private offset = 0;
  private state: SpeechState = "idle";
  private listeners = new Set<Listener>();
  private utterance: SpeechSynthesisUtterance | null = null;
  private rate = 1;

  get supported() {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    const spoken = this.text.slice(0, this.offset);
    this.listeners.forEach((fn) => fn(this.state, spoken));
  }

  speak(text: string, rate = 1) {
    if (!this.supported) return;
    this.cancel();
    this.text = text;
    this.offset = 0;
    this.rate = rate;
    this.start();
  }

  private start() {
    if (!this.supported) return;
    const remaining = this.text.slice(this.offset);
    if (!remaining.trim()) {
      this.state = "idle";
      this.emit();
      return;
    }
    const base = this.offset;
    const u = new SpeechSynthesisUtterance(remaining);
    u.rate = this.rate;
    u.onboundary = (event) => {
      if (typeof event.charIndex === "number") {
        this.offset = base + event.charIndex;
        this.emit();
      }
    };
    u.onend = () => {
      if (this.state === "paused") return;
      this.offset = this.text.length;
      this.state = "idle";
      this.emit();
    };
    this.utterance = u;
    this.state = "speaking";
    this.emit();
    window.speechSynthesis.speak(u);
  }

  pause() {
    if (!this.supported || this.state !== "speaking") return;
    this.state = "paused";
    // Cancel rather than pause: we resume from the tracked offset instead.
    window.speechSynthesis.cancel();
    this.emit();
  }

  resume() {
    if (!this.supported || this.state !== "paused") return;
    // Rewind to the start of the current word so nothing is clipped.
    const head = this.text.slice(0, this.offset);
    const lastSpace = head.lastIndexOf(" ");
    this.offset = lastSpace > 0 ? lastSpace + 1 : this.offset;
    this.start();
  }

  cancel() {
    if (!this.supported) return;
    window.speechSynthesis.cancel();
    this.utterance = null;
    this.state = "idle";
    this.offset = 0;
    this.text = "";
    this.emit();
  }

  getState() {
    return this.state;
  }
}

export const speech = new SpeechController();

type RecResult = { isFinal: boolean; 0?: { transcript: string } };
type RecEvent = { resultIndex: number; results: ArrayLike<RecResult> };
export type Recognizer = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: RecEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

/** Minimal wrapper around the Web Speech recognition API. */
export function createRecognizer(
  onFinal: (text: string) => void,
  onInterim: (t: string) => void,
): Recognizer | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const recognition = new (Ctor as new () => Recognizer)();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";
  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const transcript = result?.[0]?.transcript ?? "";
      if (result?.isFinal) onFinal(transcript.trim());
      else interim += transcript;
    }
    if (interim) onInterim(interim);
  };
  return recognition;
}
