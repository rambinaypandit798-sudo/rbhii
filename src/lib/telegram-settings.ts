import { z } from "zod";

export const telegramSettingsSchema = z.object({
  prompt: z.string().max(6000).default("You are RB Agent, Ram's helpful personal assistant. Reply briefly and never ask unsolicited follow-up questions."),
  greeting: z.string().min(1).max(1000).default("Hello, I am RB Agent. I am ready when you are."),
  commands: z.array(z.object({ command: z.string().regex(/^[a-z][a-z0-9_]{0,31}$/), instruction: z.string().min(1).max(500) })).max(20).default([{ command: "research", instruction: "Search the web for" }, { command: "remember", instruction: "Remember this note:" }, { command: "code", instruction: "Generate code for" }]),
  permissions: z.object({ research: z.boolean(), memory: z.boolean(), preview: z.boolean(), automation: z.boolean(), coding: z.boolean() }).default({ research: true, memory: true, preview: true, automation: true, coding: true }),
});
export type TelegramSettings = z.infer<typeof telegramSettingsSchema>;
export const DEFAULT_TELEGRAM_SETTINGS = telegramSettingsSchema.parse({});
export const OWNER_TELEGRAM_ID = 6004413702;
export function canUseTelegram(privateMode: boolean, senderId?: number) {
  return !privateMode || senderId === OWNER_TELEGRAM_ID;
}
export function expandCommand(text: string, settings: TelegramSettings, username = 'heyrb_bot') {
  const match = text.match(/^\/(\w+)(?:@(\w+))?(?:\s+([\s\S]*))?$/);
  if (!match) return text;
  if (match[2] && match[2].toLowerCase() !== username.toLowerCase()) return text;
  const command = settings.commands.find((item) => item.command === match[1]);
  return command ? `${command.instruction} ${match[3] ?? ""}`.trim() : text;
}export const OWNER_COMMAND = /^\/(settings|approve|reject|projects|status|build)\b/;
/** Owner commands run only for the owner in a private chat; other text is unaffected. */
export function canRunOwnerCommand(text: string, senderId?: number, chatType?: string) {
  return !OWNER_COMMAND.test(text) || (senderId === OWNER_TELEGRAM_ID && chatType === 'private');
}
