export async function sendTelegram(chatId: number, text: string) {
  const token = process.env['TELEGRAM_BOT_TOKEN'];
  if (!token) throw new Error("Telegram bot token is not saved.");
  for (const chunk of text.match(/[\s\S]{1,4000}/g) ?? []) {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: chatId, text: chunk }) });
    const result = (await response.json().catch(() => ({ ok: false }))) as { ok: boolean; description?: string };
    if (!response.ok || !result.ok) throw new Error(result.description ?? `Telegram send failed (${response.status}).`);
  }
}
