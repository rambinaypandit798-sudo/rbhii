/**
 * Local persistence for RB Agent settings, memory vault and chats.
 * Browser-only: every read is guarded so SSR never touches localStorage.
 */

import { ALLOWED_MODEL_IDS, DEFAULT_MODEL } from "@/lib/models";
export { GEMINI_MODELS, type GeminiModel } from "@/lib/models";

export type AppSettings = {
  model: string;
  githubToken: string;
  githubRepo: string;
  voiceRate: number;
};

export const DEFAULT_SETTINGS: AppSettings = {
  model: DEFAULT_MODEL,
  githubToken: "",
  githubRepo: "",
  voiceRate: 1,
};

/** Returns a model that is guaranteed to exist (old saved ids fall back). */
export function validModel(id: string | undefined) {
  return id && ALLOWED_MODEL_IDS.includes(id) ? id : DEFAULT_MODEL;
}

export type MemoryItem = { id: string; text: string; createdAt: number };
export type ChatMessage = { id: string; role: "user" | "agent"; text: string; createdAt: number; tools?: string[] };

const KEYS = {
  settings: "rb.settings",
  memory: "rb.memory",
  chat: "rb.chat",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? ({ ...(fallback as object), ...JSON.parse(raw) } as T) : fallback;
  } catch {
    return fallback;
  }
}

function readList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
}

export const store = {
  getSettings: () => read<AppSettings>(KEYS.settings, DEFAULT_SETTINGS),
  saveSettings: (s: AppSettings) => write(KEYS.settings, s),

  getMemory: () => readList<MemoryItem>(KEYS.memory),
  saveMemory: (items: MemoryItem[]) => write(KEYS.memory, items),

  getChat: () => readList<ChatMessage>(KEYS.chat),
  saveChat: (items: ChatMessage[]) => write(KEYS.chat, items),
};

export const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());
