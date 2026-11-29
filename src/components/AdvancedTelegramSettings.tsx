import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { LockKeyhole, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getAdvancedTelegram, saveAdvancedTelegram, resumeAiAccess } from "@/lib/telegram-admin.functions";
import { DEFAULT_TELEGRAM_SETTINGS, type TelegramSettings } from "@/lib/telegram-settings";
import { setPrivateMode } from "@/lib/agent.functions";

export function AdvancedTelegramSettings({ privateMode, onPrivateMode }: { privateMode: boolean; onPrivateMode: (value: boolean) => void }) {
  const [code, setCode] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [settings, setSettings] = useState<TelegramSettings>(DEFAULT_TELEGRAM_SETTINGS);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useServerFn(getAdvancedTelegram);
  const save = useServerFn(saveAdvancedTelegram);
  const savePrivate = useServerFn(setPrivateMode);
  const resume = useServerFn(resumeAiAccess);
  const permissionLabels = { research: 'Web research', memory: 'Memory and notes', preview: 'Content previews', automation: 'Device actions', coding: 'Code and public GitHub reads' };
  return <section className="mt-5 space-y-4 border-t border-border pt-5">
    <h2 className="text-sm font-semibold">Advanced Telegram Settings</h2>
    {!unlocked ? <div className="space-y-3"><p className="text-sm text-muted-foreground">Send /settings to @heyrb_bot from your private Telegram chat, then enter the access code.</p><div className="flex gap-2"><Input type="password" autoComplete="off" aria-label="Telegram settings access code" placeholder="Access code" value={code} onChange={e => setCode(e.target.value)} /><Button disabled={busy || !code.trim()} onClick={async () => { setBusy(true); try { setSettings(await load({ data: { code } })); setUnlocked(true); setMessage(''); } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not unlock.'); } finally { setBusy(false); } }}><LockKeyhole />Unlock</Button></div></div> : <>
      <label className="flex items-center justify-between gap-3"><span className="text-sm font-medium">Private Bot Mode</span><Switch checked={privateMode} disabled={busy} onCheckedChange={async enabled => { setBusy(true); setMessage(''); try { await savePrivate({ data: { enabled, code } }); onPrivateMode(enabled); setMessage('Private Bot Mode saved.'); } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save private mode.'); } finally { setBusy(false); } }} aria-label="Private Bot Mode" /></label>
      <p className="text-xs text-muted-foreground">When enabled, only Telegram user 6004413702 can interact. Others receive Access Denied.</p>
      <label className="block space-y-2 text-sm"><span>System prompt template</span><Textarea value={settings.prompt} maxLength={6000} onChange={e => setSettings({ ...settings, prompt: e.target.value })} rows={4} /></label>
      <label className="block space-y-2 text-sm"><span>Welcome message</span><Textarea value={settings.greeting} maxLength={1000} onChange={e => setSettings({ ...settings, greeting: e.target.value })} /></label>
      <h3 className="text-sm font-medium">Active permissions</h3>
      {Object.entries(permissionLabels).map(([key, label]) => { const permission = key as keyof TelegramSettings['permissions']; return <label key={key} className="flex items-center justify-between gap-3 text-sm"><span>{label}</span><Switch aria-label={label} checked={settings.permissions[permission]} onCheckedChange={enabled => setSettings({ ...settings, permissions: { ...settings.permissions, [permission]: enabled } })} /></label>; })}
      <div className="flex items-center justify-between"><h3 className="text-sm font-medium">Trigger commands</h3><Button size="icon" variant="ghost" aria-label="Add trigger command" disabled={settings.commands.length >= 20} onClick={() => setSettings({ ...settings, commands: [...settings.commands, { command: '', instruction: '' }] })}><Plus /></Button></div>
      {settings.commands.map((command, index) => <div key={index} className="flex items-start gap-2"><div className="min-w-0 flex-1 space-y-2"><Input aria-label={`Command ${index + 1}`} placeholder="command (without /)" value={command.command} onChange={e => setSettings({ ...settings, commands: settings.commands.map((item, i) => i === index ? { ...item, command: e.target.value } : item) })} /><Input aria-label={`Command instruction ${index + 1}`} placeholder="Instruction" value={command.instruction} onChange={e => setSettings({ ...settings, commands: settings.commands.map((item, i) => i === index ? { ...item, instruction: e.target.value } : item) })} /></div><Button variant="ghost" size="icon" aria-label={`Delete command ${index + 1}`} onClick={() => setSettings({ ...settings, commands: settings.commands.filter((_, i) => i !== index) })}><Trash2 /></Button></div>)}
      <Button disabled={busy} onClick={async () => { setBusy(true); setMessage(''); try { await save({ data: { code, settings, privateMode } }); setMessage('Telegram settings saved.'); } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save.'); } finally { setBusy(false); } }}><Save />Save Telegram settings</Button>
      <Button variant="outline" disabled={busy} onClick={async () => { setBusy(true); try { await resume({ data: { code } }); setMessage('AI access resumed. Start a fresh request after restoring service access.'); } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not resume.'); } finally { setBusy(false); } }}>Resume AI after restoring access</Button>
    </>}
    {message ? <p role="status" className="text-sm">{message}</p> : null}
  </section>;
}