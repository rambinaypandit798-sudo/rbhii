import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ownerApprovals, ownerDecide, ownerRequestBuild } from "@/lib/owner.functions";

type Approval = {
  id: string;
  kind: string;
  plan: string;
  diff: string;
  status: string;
  result: string | null;
  created_at: string;
};

/**
 * Owner approval panel — no sign-in screen.
 * Owner proves ownership with the short-lived code delivered
 * only to the owner through a signed private Telegram update.
 * Every risky action stays "pending" until the owner approves it
 * here or with /approve <id> on Telegram.
 */
export function ApprovalPanel() {
  const [code, setCode] = useState("");
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("main");

  const loadApprovals = useServerFn(ownerApprovals);
  const decide = useServerFn(ownerDecide);
  const requestBuild = useServerFn(ownerRequestBuild);

  const load = async () => {
    if (!code) { setStatus("Pehle Telegram se mila owner code dalo."); return; }
    setLoading(true); setStatus("");
    try {
      setApprovals(await loadApprovals({ data: { code } }));
    } catch {
      setStatus("Code galat hai ya khatm ho gaya hai. Telegram se naya code lo.");
    } finally { setLoading(false); }
  };

  const onDecide = async (id: string, approve: boolean) => {
    setStatus("");
    try {
      const r = await decide({ data: { code, id, approve } });
      setStatus(r.message);
      await load();
    } catch {
      setStatus("Decision save nahi ho paya. Dobara try karo.");
    }
  };

  const onRequestBuild = async () => {
    if (!code || !repo) { setStatus("Owner code aur repo (owner/name) dono dalo."); return; }
    setStatus("");
    try {
      const r = await requestBuild({ data: { code, repo, branch } });
      if (!r.ok) { setStatus(r.error); return; }
      setStatus("Approval request ban gaya hai. Neeche se Approve karo, tabhi APK build chalega.");
      await load();
    } catch {
      setStatus("Build request nahi ban paya.");
    }
  };

  return (
    <div className="glass-card mb-4 p-4">
      <p className="text-sm font-medium">Owner approval — bina tumhari haan ke kuch nahi chalega</p>
      <p className="text-xs text-muted-foreground">
        Har GitHub write, push, APK build aur delete pehle yahan pending rahega.
        Approve karoge tabhi chalega, phir jawab aayega: Boss, ye kaam ho gaya, check kar lo.
      </p>

      <div className="mt-3 flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Telegram se mila owner code"
          className="flex-1 rounded-xl border px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-60"
        >
          Approvals dikhao
        </button>
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={repo}
          onChange={(e) => setRepo(e.target.value)}
          placeholder="Repo: owner/name"
          className="flex-1 rounded-xl border px-3 py-2 text-sm"
        />
        <input
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          placeholder="Branch: main"
          className="w-28 rounded-xl border px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={onRequestBuild}
          className="rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground"
        >
          APK build maango
        </button>
      </div>

      {status ? <p className="mt-3 text-sm">{status}</p> : null}

      <div className="mt-3 space-y-3">
        {approvals.map((a) => (
          <div key={a.id} className="rounded-xl border p-3">
            <p className="text-sm font-medium">{a.kind} — {a.status}</p>
            <p className="text-xs whitespace-pre-wrap">{a.plan}</p>
            {a.diff ? <pre className="mt-2 max-h-40 overflow-auto text-xs">{a.diff}</pre> : null}
            {a.result ? <p className="mt-2 text-xs">{a.result}</p> : null}
            {a.status === "pending" ? (
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => onDecide(a.id, true)}
                  className="rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => onDecide(a.id, false)}
                  className="rounded-xl border px-3 py-2 text-sm"
                >
                  Reject
                </button>
              </div>
            ) : null}
          </div>
        ))}
        {approvals.length === 0 ? (
          <p className="text-xs text-muted-foreground">Abhi koi pending approval nahi hai.</p>
        ) : null}
      </div>
    </div>
  );
}
