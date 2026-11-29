// RB Agent — Automation (manual edit, no Lovable AI credit used)
// Rule: koi bhi reply / call / upload bina Vinay ki Hindi "Haan" ke nahi hoga.
// Koi real key/token is file mein nahi hai. Sirf env naam hain, value nahi.

export type Channel = "youtube" | "telegram" | "whatsapp" | "facebook";

export type AutomationSettings = {
  master: boolean;
  youtube: boolean;
  telegram: boolean;
  whatsapp: boolean;
  facebook: boolean;
  // Ye dono hamesha ON rahenge, band nahi ho sakte
  encryptedStorage: true;
  hindiConfirmation: true;
};

export const DEFAULT_AUTOMATION: AutomationSettings = {
  master: false,
  youtube: false,
  telegram: false,
  whatsapp: false,
  facebook: false,
  encryptedStorage: true,
  hindiConfirmation: true,
};

export type IncomingMessage = {
  channel: Channel;
  from: string;
  text: string;
  receivedAt: string;
};

// Sirf sujhaav banata hai, bhejta nahi. Bhejne se pehle ApprovalPanel se "Haan" chahiye.
export function suggestReply(msg: IncomingMessage): string {
  if (!msg.text.trim()) return "Is message ka jawab kya dun, Vinay?";
  return `Vinay, ${msg.channel} par ${msg.from} ka message aaya hai: "${msg.text}". Tum batao, iska kya reply karun?`;
}

// YouTube automation — sirf plan/taiyaari, upload bina approval ke nahi
export type YouTubeJob = {
  title: string;
  description: string;
  thumbnailNote: string;
  scheduleAt: string | null;
};

export function prepareYouTubeJob(input: Partial<YouTubeJob>): YouTubeJob {
  return {
    title: input.title ?? "",
    description: input.description ?? "",
    thumbnailNote: input.thumbnailNote ?? "",
    scheduleAt: input.scheduleAt ?? null,
  };
}

// Approval ke bina koi action nahi — ye function sirf check karta hai
export function needsApproval(action: string): boolean {
  return ["reply", "call", "upload", "post", "send"].includes(action);
}
