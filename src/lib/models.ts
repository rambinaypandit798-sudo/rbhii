export type GeminiModel = {
  id: string;
  label: string;
  tier: "Lite" | "Flash" | "Pro";
  note: string;
};

/** Gemini models available through Lovable AI, lightest to most capable. */
export const GEMINI_MODELS: GeminiModel[] = [
  { id: "google/gemini-2.5-flash-lite", label: "Gemini 2.5 Flash Lite", tier: "Lite", note: "Fastest, lowest cost" },
  { id: "google/gemini-2.5-flash", label: "Gemini 2.5 Flash", tier: "Flash", note: "Everyday speed" },
  { id: "google/gemini-3.1-flash-lite", label: "Gemini 3.1 Flash Lite", tier: "Lite", note: "Light and newer" },
  { id: "google/gemini-3-flash-preview", label: "Gemini 3 Flash", tier: "Flash", note: "Balanced default" },
  { id: "google/gemini-3.5-flash", label: "Gemini 3.5 Flash", tier: "Flash", note: "Smarter flash" },
  { id: "google/gemini-3.6-flash", label: "Gemini 3.6 Flash", tier: "Flash", note: "Coding and reasoning" },
  { id: "google/gemini-3.7-flash", label: "Gemini 3.7 Flash", tier: "Flash", note: "Coding and reasoning" },
  { id: "google/gemini-3.8-flash", label: "Gemini 3.8 Flash", tier: "Flash", note: "Newest flash" },
  { id: "google/gemini-2.5-pro", label: "Gemini 2.5 Pro", tier: "Pro", note: "Deep reasoning" },
  { id: "google/gemini-3.1-pro-preview", label: "Gemini 3.1 Pro", tier: "Pro", note: "Highest intelligence" },
];

export const DEFAULT_MODEL = "google/gemini-3-flash-preview";
export const ALLOWED_MODEL_IDS = GEMINI_MODELS.map((m) => m.id);
