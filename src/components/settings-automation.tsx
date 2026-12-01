// RB Assistant — Settings + Automation switches (manual edit, no Lovable AI)
// Vinay ki Settings mein chaaro connection ek jagah honge.
// Koi switch ON karne se koi message/reply apne aap nahi jayega —
// har reply/call/upload se pehle ApprovalPanel se Hindi "Haan" chahiye.

import { useState } from "react";
import { DEFAULT_AUTOMATION, type AutomationSettings, type Channel } from "@/lib/automation";

const CHANNELS: { id: Channel; label: string; hint: string }[] = [
  { id: "youtube", label: "YouTube", hint: "Upload, title, description, thumbnail, schedule" },
  { id: "telegram", label: "Telegram", hint: "Message aaye to batayega, jawab sujhayega" },
  { id: "whatsapp", label: "WhatsApp", hint: "Message aaye to batayega, jawab sujhayega" },
  { id: "facebook", label: "Facebook", hint: "Message aaye to batayega, jawab sujhayega" },
];

export function AutomationSettingsPanel() {
  const [settings, setSettings] = useState<AutomationSettings>(DEFAULT_AUTOMATION);

  const toggle = (id: Channel) =>
    setSettings((s) => ({ ...s, [id]: !s[id] }));

  return (
    <section className="glass-card mb-4 space-y-3 p-4">
      <h2>Automation Settings</h2>
      <label>
        <input
          type="checkbox"
          checked={settings.master}
          onChange={() => setSettings((s) => ({ ...s, master: !s.master }))}
        />
        Automation master on/off
      </label>

      {CHANNELS.map((c) => (
        <label key={c.id}>
          <input
            type="checkbox"
            checked={settings[c.id]}
            disabled={!settings.master}
            onChange={() => toggle(c.id)}
          />
          {c.label} — {c.hint}
        </label>
      ))}

      <p>Encrypted storage: ON (band nahi ho sakta)</p>
      <p>Hindi confirmation: ON (band nahi ho sakta)</p>
      <p>Rule: bina Vinay ki “Haan” ke koi reply, call ya upload nahi hoga.</p>
    </section>
  );
}
