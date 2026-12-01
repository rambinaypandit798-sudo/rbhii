import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { approvalRequestText, canExecute, doneText, type GatedKind } from "./approval-gate";
import { sendTelegram } from "./telegram-send.server";
import { OWNER_TELEGRAM_ID } from "./telegram-settings";

const REPO = /^[\w.-]+\/[\w.-]+$/;

function github(path: string, init: RequestInit = {}) {
  const token = process.env['GITHUB_TOKEN'];
  if (!token) throw new Error("No authorized GitHub connection: save a GITHUB_TOKEN secret with repo and workflow access.");
  return fetch(`https://api.github.com/${path}`, { ...init, headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "User-Agent": "rb-agent", ...(init.headers ?? {}) } });
}

/** Reads the latest commit diff so the owner sees exactly what will be built. */
export async function latestCommitDiff(repo: string, branch: string) {
  if (!REPO.test(repo)) throw new Error("Repository must look like owner/name.");
  const response = await github(`repos/${repo}/commits/${encodeURIComponent(branch)}`);
  if (!response.ok) throw new Error(`GitHub could not read ${repo}@${branch} (${response.status}).`);
  const commit = (await response.json()) as { sha: string; commit: { message: string }; files?: { filename: string; status: string; patch?: string }[] };
  const diff = (commit.files ?? []).map((f) => `--- ${f.status}: ${f.filename}\n${(f.patch ?? "").slice(0, 1500)}`).join("\n\n");
  return { sha: commit.sha, message: commit.commit.message, diff };
}

export async function createApproval(kind: GatedKind, plan: string, diff: string, payload: Record<string, string>) {
  const { data, error } = await supabaseAdmin.from("approvals").insert({ kind, plan, diff, payload }).select("id, kind, plan, diff").single();
  if (error || !data) throw new Error("Could not record the approval request.");
  await sendTelegram(OWNER_TELEGRAM_ID, approvalRequestText(data)).catch(() => undefined);
  return data;
}

export async function requestApkBuild(repo: string, branch = "main") {
  const { sha, message, diff } = await latestCommitDiff(repo, branch);
  const plan = `Trigger the "Build Android APK" workflow (build-apk.yml) on ${repo}@${branch} at commit ${sha.slice(0, 7)} (${message.split("\n")[0]}). Nothing runs until the owner approves.`;
  return createApproval("apk_build", plan, diff, { repo, branch, sha });
}

export async function listApprovals() {
  const { data, error } = await supabaseAdmin.from("approvals").select("id, kind, plan, diff, status, result, created_at").order("created_at", { ascending: false }).limit(30);
  if (error) throw new Error("Could not load approvals.");
  return data ?? [];
}

/** Records the owner's decision, then executes only an approved, not-yet-run action. */
export async function decideApproval(id: string, approve: boolean) {
  const { data: claimed, error } = await supabaseAdmin.from("approvals").update({ status: approve ? "approved" : "rejected", decided_at: new Date().toISOString() }).eq("id", id).eq("status", "pending").select("id, kind, payload, status").maybeSingle();
  if (error) throw new Error("Could not save the decision.");
  if (!claimed) return { status: "unchanged", message: "This request was already decided or does not exist." };
  if (!approve) return { status: "rejected", message: "Theek hai Boss, ye kaam cancel kar diya." };
  if (!canExecute(claimed)) throw new Error("Action is not approved.");
  await supabaseAdmin.from("approvals").update({ status: "executing" }).eq("id", id).eq("status", "approved");
  try {
    const message = await execute(claimed.kind, claimed.payload as Record<string, string>);
    await supabaseAdmin.from("approvals").update({ status: "executed", result: message }).eq("id", id);
    return { status: "executed", message };
  } catch (e) {
    const message = `Kaam nahi ho paya: ${e instanceof Error ? e.message : "unknown error"}`;
    await supabaseAdmin.from("approvals").update({ status: "failed", result: message }).eq("id", id);
    return { status: "failed", message };
  }
}

async function execute(kind: string, payload: Record<string, string>) {
  if (kind !== "apk_build") throw new Error(`No authorized integration executes ${kind} yet.`);
  const repo = payload["repo"] ?? "";
  const branch = payload["branch"] ?? "main";
  if (!REPO.test(repo)) throw new Error("Invalid repository.");
  const response = await github(`repos/${repo}/actions/workflows/build-apk.yml/dispatches`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: branch }) });
  if (response.status !== 204) throw new Error(`GitHub refused the build (${response.status}): ${(await response.text()).slice(0, 300)}`);
  return doneText(`APK build workflow started on ${repo}@${branch}. The debug APK artifact "rb-agent-debug-apk" appears on the run page when it finishes.`, `https://github.com/${repo}/actions/workflows/build-apk.yml`);
}
