/** Permission-first gate: risky actions run only after the owner's explicit Yes. */
export const GATED_KINDS = ["github_write", "github_push", "github_pull_private", "apk_build", "delete", "release"] as const;
export type GatedKind = (typeof GATED_KINDS)[number];
export type ApprovalStatus = "pending" | "approved" | "rejected" | "executing" | "executed" | "failed";

export function isGatedKind(kind: string): kind is GatedKind {
  return (GATED_KINDS as readonly string[]).includes(kind);
}

/** Only an approval the owner explicitly approved, and not yet run, may execute. */
export function canExecute(approval: { status: string; kind: string }) {
  return isGatedKind(approval.kind) && approval.status === "approved";
}

/** Owner decisions are accepted only from the owner's private Telegram chat or a verified owner code. */
export function parseDecision(text: string): { id: string; approve: boolean } | null {
  const match = text.trim().match(/^\/(approve|reject)(?:@\w+)?\s+([0-9a-f-]{36})$/i);
  if (!match?.[1] || !match[2]) return null;
  return { id: match[2].toLowerCase(), approve: match[1].toLowerCase() === "approve" };
}

export function approvalRequestText(a: { id: string; kind: string; plan: string; diff: string }) {
  const diff = a.diff.length > 2500 ? `${a.diff.slice(0, 2500)}\n… (diff truncated)` : a.diff;
  return `Approval needed (${a.kind})\n\nPlan:\n${a.plan}\n\nDiff:\n${diff || "(no diff)"}\n\nReply /approve ${a.id} to run it, or /reject ${a.id} to cancel.`;
}

export function doneText(changed: string, link?: string) {
  return `Boss, ye kaam ho gaya, check kar lo.\n• Kya badla: ${changed}${link ? `\n• Link: ${link}` : ""}`;
}
