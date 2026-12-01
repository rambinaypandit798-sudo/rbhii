import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const code = z.string().min(1).max(100);
async function owner(value: string) { const { verifySettingsCode } = await import("./telegram-admin.server"); await verifySettingsCode(value); }

export const ownerApprovals = createServerFn({ method: "POST" }).validator((d) => z.object({ code }).parse(d)).handler(async ({ data }) => {
  await owner(data.code); const { listApprovals } = await import("./approvals.server"); return listApprovals();
});
export const ownerRequestBuild = createServerFn({ method: "POST" }).validator((d) => z.object({ code, repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/), branch: z.string().min(1).max(100) }).parse(d)).handler(async ({ data }) => {
  await owner(data.code); const { requestApkBuild } = await import("./approvals.server");
  try { const a = await requestApkBuild(data.repo, data.branch); return { ok: true as const, id: a.id, plan: a.plan, diff: a.diff }; }
  catch (e) { return { ok: false as const, error: e instanceof Error ? e.message : "Could not prepare the build." }; }
});
export const ownerDecide = createServerFn({ method: "POST" }).validator((d) => z.object({ code, id: z.string().uuid(), approve: z.boolean() }).parse(d)).handler(async ({ data }) => {
  await owner(data.code); const { decideApproval } = await import("./approvals.server"); return decideApproval(data.id, data.approve);
});
export const ownerProjects = createServerFn({ method: "POST" }).validator((d) => z.object({ code }).parse(d)).handler(async ({ data }) => {
  await owner(data.code); const { listProjects } = await import("./projects.server"); return listProjects();
});
export const ownerSaveProject = createServerFn({ method: "POST" }).validator((d) => z.object({ code, name: z.string().min(1).max(120), repo: z.string().max(200).optional(), status: z.string().max(60).optional(), task: z.string().max(500).optional() }).parse(d)).handler(async ({ data }) => {
  await owner(data.code); const { saveProject } = await import("./projects.server"); const { code: _c, ...input } = data; return saveProject(input);
});
