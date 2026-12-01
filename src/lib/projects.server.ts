import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function listProjects() {
  const { data, error } = await supabaseAdmin.from("owner_projects").select("id, name, repo, status, notes, updated_at").order("updated_at", { ascending: false }).limit(100);
  if (error) throw new Error("Could not load projects.");
  return data ?? [];
}

export async function projectStatus(name: string) {
  const { data: project, error } = await supabaseAdmin.from("owner_projects").select("id, name, repo, status, notes, updated_at").ilike("name", name.trim()).maybeSingle();
  if (error) throw new Error("Could not load project.");
  if (!project) return null;
  const [tasks, history] = await Promise.all([
    supabaseAdmin.from("project_tasks").select("title, done, created_at").eq("project_id", project.id).order("created_at", { ascending: false }).limit(50),
    supabaseAdmin.from("project_history").select("entry, created_at").eq("project_id", project.id).order("created_at", { ascending: false }).limit(20),
  ]);
  return { ...project, tasks: tasks.data ?? [], history: history.data ?? [] };
}

export async function saveProject(input: { name: string; repo?: string | undefined; status?: string | undefined; notes?: string | undefined; task?: string | undefined; history?: string | undefined }) {
  const name = input.name.trim();
  const { data: existing } = await supabaseAdmin.from("owner_projects").select("id").ilike("name", name).maybeSingle();
  const fields = { ...(input.repo !== undefined ? { repo: input.repo } : {}), ...(input.status ? { status: input.status } : {}), ...(input.notes !== undefined ? { notes: input.notes } : {}), updated_at: new Date().toISOString() };
  const result = existing
    ? await supabaseAdmin.from("owner_projects").update(fields).eq("id", existing.id).select("id").single()
    : await supabaseAdmin.from("owner_projects").insert({ name, ...fields }).select("id").single();
  if (result.error || !result.data) throw new Error("Could not save project.");
  const id = result.data.id;
  if (input.task) { const { error } = await supabaseAdmin.from("project_tasks").insert({ project_id: id, title: input.task }); if (error) throw new Error("Could not save task."); }
  const entry = input.history ?? (input.status ? `Status set to ${input.status}` : existing ? "Project updated" : "Project created");
  await supabaseAdmin.from("project_history").insert({ project_id: id, entry });
  return { id, name };
}
