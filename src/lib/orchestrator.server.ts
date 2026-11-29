import { streamText, stepCountIs, type ModelMessage } from "ai";
import { createLovableAiGatewayProvider } from "./gateway/gateway-helpers.server";
import { createAgentTools, ORCHESTRATOR_PROMPT, type Operation } from "./agent-tools.server";
import { cleanReply, GatewayError } from "./ai.server";
import { DEFAULT_TELEGRAM_SETTINGS, type TelegramSettings } from "./telegram-settings";

export async function orchestrate(model: string, history: ModelMessage[], latest: string, settings: TelegramSettings = DEFAULT_TELEGRAM_SETTINGS, signal?: AbortSignal) {
  const key = process.env['LOVABLE_API_KEY'];
  if (!key) throw new GatewayError(401, "AI is not configured.");
  const provider = createLovableAiGatewayProvider(key, undefined, { baseURL: "https://ai.gateway.lovable.dev/v1" });
  const operations: Operation[] = [];
  const result = streamText({
    model: provider(model), maxRetries: 0, stopWhen: stepCountIs(50), ...(signal ? { abortSignal: signal } : {}),
    system: `${ORCHESTRATOR_PROMPT}\nCustom behavior: ${settings.prompt}\nPermissions: ${JSON.stringify(settings.permissions)}`,
    messages: [...history, { role: "user", content: latest }],
    tools: createAgentTools(model, latest, settings, signal),
    onStepFinish: step => { operations.push(...step.toolResults.flatMap(r => r ? [{ name: r.toolName, input: r.input, output: r.output }] : [])); },
  });
  try {
    for await (const part of result.fullStream) {
      if (part.type === 'error') throw part.error;
      if (part.type === 'abort') throw new GatewayError(499, 'Request stopped.');
    }
    const reply = await result.text;
    if (!reply.trim()) throw new GatewayError(403, "The AI returned no answer or refused this request.");
    return { reply: cleanReply(reply), operations: operations.map(r => ({ name: r.name, input: JSON.stringify(r.input) ?? "null", output: JSON.stringify(r.output) ?? "null" })) };
  } catch (error) {
    if (error instanceof GatewayError) throw error;
    const status = error && typeof error === "object" && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 500;
    throw new GatewayError(status, error instanceof Error ? error.message : "The AI task failed.");
  }
}