import { supabaseAdmin } from '@/integrations/supabase/client.server';

export async function assertAiAccess() {
  const { data, error } = await supabaseAdmin.from('app_settings').select('value').eq('key', 'ai_access_pause').maybeSingle();
  if (error) throw new Error('Could not verify AI access.');
  const value = data?.value;
  if (value && typeof value === 'object' && !Array.isArray(value) && typeof value['message'] === 'string') throw new Error(value['message']);
}
export async function recordAiBlock(status: number, body: unknown) {
  if (status !== 402 && status !== 403) return;
  const value = body && typeof body === 'object' ? body : {};
  const message = 'message' in value && typeof value.message === 'string' ? value.message : 'AI access is paused. Restore access, then resume from Telegram settings.';
  const { error } = await supabaseAdmin.from('app_settings').upsert({ key: 'ai_access_pause', value: { status, message }, updated_at: new Date().toISOString() });
  if (error) throw new Error('AI access was denied and its paused state could not be saved.');
}
export async function guardedAiFetch(input: RequestInfo | URL, init?: RequestInit) {
  await assertAiAccess();
  const response = await fetch(input, init);
  if (response.status === 402 || response.status === 403) await recordAiBlock(response.status, await response.clone().json().catch(() => null));
  return response;
}