import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, LockKeyhole, Rocket, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ownerApprovals, ownerDecide, ownerRequestBuild } from "@/lib/owner.functions";

type Approval = { id: string; kind: string; plan: string; diff: string; status: string; result: string | null; created_at: string };
const msg = (e: unknown, f: string) => (e instanceof Error ? e.message : f);

/** Owner-only approvals: unlocked by the short-lived code the bot sends to the owner's private chat. Never stored. */
export function ApprovalPanel() {
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [items, setItems] = useState<Approval[]>([]);
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("main");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const list = useServerFn(ownerApprovals);
  const decide = useServerFn(ownerDecide);
  const request = useServerFn(ownerRequestBuild);

  const refresh = async () => setItems((await list({ data: { code } })) as Approval[]);
  const run = async (fn: () => Promise<void>, fail: string) => {
    setBusy(true); setMessage("");
    try { await fn(); } catch (e) { setMessage(msg(e, fail)); } finally { setBusy(false); }
  };
  const pending = items.filter((a) => a.status === "pending");

  return (
    <section className="glass-card mb-4 space-y-3 p-4">
      <p className="text-sm font-medium">Owner approvals</p>
      {!unlocked ? (
        <>
          <p className="text-xs text-muted-foreground">Send /settings to @heyrb_bot from your private Telegram chat, then enter the access code.</p>
          <div className="flex gap-2">
            <Input type="password" autoComplete="off" aria-label="Owner access code" placeholder="Access code" value={code} onChange={(e) => setCode(e.target.value)} />
            <Button disabled={busy || !code.trim()} onClick={() => run(async () => { await refresh(); setUnlocked(true); }, "Could not unlock.")}><LockKeyhole />Unlock</Button>
          </div>
        </>
      ) : (
        <>
          <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void run(async () => {
            const r = await request({ data: { code, repo: repo.trim(), branch: branch.trim() } });
            if (!r.ok) throw new Error(r.error);
            setMessage("Build request ready. Review the plan below and approve it."); await refresh();
          }, "Could not prepare the build."); }}>
            <Input className="min-w-40 flex-1" aria-label="Repository" placeholder="owner/name" value={repo} onChange={(e) => setRepo(e.target.value)} />
            <Input className="w-28" aria-label="Branch" placeholder="main" value={branch} onChange={(e) => setBranch(e.target.value)} />
            <Button type="submit" disabled={busy || !/^[\w.-]+\/[\w.-]+$/.test(repo.trim()) || !branch.trim()}><Rocket />Request APK build</Button>
          </form>
          {pending.length === 0 ? <p className="text-xs text-muted-foreground">No pending approvals.</p> : null}
          {pending.map((a) => (
            <div key={a.id} className="space-y-2 rounded-xl border border-border p-3">
              <p className="text-xs font-medium uppercase text-muted-foreground">{a.kind}</p>
              <p className="text-sm">{a.plan}</p>
              <pre className="max-h-60 overflow-auto rounded-lg bg-muted p-2 text-xs">{a.diff || "(no diff)"}</pre>
              <div className="flex gap-2">
                <Button size="sm" disabled={busy} onClick={() => run(async () => { const r = await decide({ data: { code, id: a.id, approve: true } }); setMessage(r.message); await refresh(); }, "Could not approve.")}><Check />Approve</Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => run(async () => { const r = await decide({ data: { code, id: a.id, approve: false } }); setMessage(r.message); await refresh(); }, "Could not reject.")}><X />Reject</Button>
              </div>
            </div>
          ))}
        </>
      )}
      {message ? <p role="status" className="whitespace-pre-line text-sm">{message}</p> : null}
    </section>
  );
}
