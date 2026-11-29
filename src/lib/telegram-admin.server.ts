import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { DEFAULT_TELEGRAM_SETTINGS, telegramSettingsSchema } from "./telegram-settings";

export async function issueSettingsCode() {
  const code = randomBytes(24).toString('base64url');
  const { error } = await supabaseAdmin.from('app_settings').upsert({ key: 'telegram_settings_access', value: { hash: createHash('sha256').update(code).digest('hex'), expires: Date.now() + 15 * 60 * 1000 } });
  if (error) throw new Error(error.message);
  return code;
}
export async function verifySettingsCode(code: string) {
  const { data, error } = await supabaseAdmin.from('app_settings').select('value').eq('key', 'telegram_settings_access').maybeSingle();
  const value = data?.value;
  if (error || !value || typeof value !== 'object' || Array.isArray(value) || typeof value['hash'] !== 'string' || typeof value['expires'] !== 'number' || value['expires'] < Date.now()) throw new Error('Send /settings to your Telegram bot for a new access code.');
  const actual = Buffer.from(createHash('sha256').update(code).digest('hex'));
  const expected = Buffer.from(value['hash']);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new Error('Access code is invalid.');
}
export async function readTelegramSettings() {
  const { data, error } = await supabaseAdmin.from('app_settings').select('value').eq('key', 'telegram_advanced').maybeSingle();
  if (error) throw new Error(error.message);
  const result = telegramSettingsSchema.safeParse(data?.value);
  return result.success ? result.data : DEFAULT_TELEGRAM_SETTINGS;
}