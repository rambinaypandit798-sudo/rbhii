import { describe, expect, it } from 'vitest';
import { canUseTelegram, DEFAULT_TELEGRAM_SETTINGS, expandCommand, telegramSettingsSchema } from './telegram-settings';
import { previewHtml } from './operation-output';

describe('Telegram owner whitelist', () => {
  it('allows sender 6004413702 when private mode is on', () => { expect(canUseTelegram(true, 6004413702)).toBe(true); });
  it('blocks other senders when private mode is on', () => { expect(canUseTelegram(true, 123)).toBe(false); expect(canUseTelegram(true)).toBe(false); });
  it('allows normal interaction when private mode is off', () => { expect(canUseTelegram(false, 123)).toBe(true); });
});
describe('Telegram commands and permissions', () => {
  it('applies configured command instructions to user input', () => { expect(expandCommand('/remember buy milk', DEFAULT_TELEGRAM_SETTINGS)).toBe('Remember this note: buy milk'); });
  it('does not handle commands addressed to a different bot', () => { expect(expandCommand('/remember@other_bot buy milk', DEFAULT_TELEGRAM_SETTINGS)).toBe('/remember@other_bot buy milk'); });
  it('preserves explicitly disabled permissions', () => { const settings = telegramSettingsSchema.parse({ permissions: { research: false, memory: false, preview: false, automation: false, coding: false } }); expect(Object.values(settings.permissions).every(value => value === false)).toBe(true); });
});
it('reads preview HTML from serialized server operation results', () => { expect(previewHtml('{"html":"<h1>Test</h1>"}')).toBe('<h1>Test</h1>'); expect(previewHtml('{"saved":true}')).toBeNull(); });
import { canRunOwnerCommand } from "./telegram-settings";
describe("owner-only Telegram commands", () => {
  it("allows the owner in a private chat", () => expect(canRunOwnerCommand("/approve x", 6004413702, "private")).toBe(true));
  it("denies other users", () => expect(canRunOwnerCommand("/build a/b", 1234, "private")).toBe(false));
  it("denies the owner in a group", () => expect(canRunOwnerCommand("/projects", 6004413702, "group")).toBe(false));
  it("leaves normal messages alone", () => expect(canRunOwnerCommand("hello", 1234, "private")).toBe(true));
});
