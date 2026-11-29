import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { telegramSettingsSchema } from "./telegram-settings";

export const getAdvancedTelegram = createServerFn({ method: 'POST' }).validator(d => z.object({ code: z.string().min(1).max(100) }).parse(d)).handler(async ({ data }) => {
  const { verifySettingsCode, readTelegramSettings } = await import('./telegram-admin.server');
  await verifySettingsCode(data.code);
  return readTelegramSettings();
});
export const saveAdvancedTelegram = createServerFn({ method: 'POST' }).validator(d => z.object({ code: z.string().min(1).max(100), settings: telegramSettingsSchema, privateMode: z.boolean() }).parse(d)).handler(async ({ data }) => {
  const { verifySettingsCode } = await import('./telegram-admin.server');
  await verifySettingsCode(data.code);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.from('app_settings').upsert([{ key: 'telegram_advanced', value: data.settings, updated_at: new Date().toISOString() }, { key: 'telegram_private_mode', value: data.privateMode, updated_at: new Date().toISOString() }]);
  if (error) throw new Error(error.message);
  return { saved: true };
});

export const resumeAiAccess = createServerFn({ method: 'POST' }).validator(d => z.object({ code: z.string().min(1).max(100) }).parse(d)).handler(async ({ data }) => {
  const { verifySettingsCode } = await import('./telegram-admin.server');
  await verifySettingsCode(data.code);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.from('app_settings').delete().eq('key', 'ai_access_pause');
  if (error) throw new Error(error.message);
  return { resumed: true };
});