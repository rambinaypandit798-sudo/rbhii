import { Capacitor, registerPlugin } from "@capacitor/core";
import { isDeviceAction, type DeviceAction } from "./device-action";

type DeviceResult = { executed: boolean; action: string; note?: string };
const DeviceControl = registerPlugin<{ runCommand(action: DeviceAction): Promise<DeviceResult> }>("DeviceControl");

/** Returns the queued device action from a reply's tool operations, if any. */
export function deviceActionFrom(operations: { name: string; output: unknown }[] | undefined): DeviceAction | null {
  for (const op of operations ?? []) {
    if (op.name !== "device_command") continue;
    let out: unknown = op.output;
    if (typeof out === "string") { try { out = JSON.parse(out); } catch { continue; } }
    const action = out && typeof out === "object" && "action" in out ? (out as { action: unknown }).action : null;
    if (isDeviceAction(action)) return action;
  }
  return null;
}

/** Runs the action on the phone. Success is reported only when the native layer confirms it. */
export async function runDeviceAction(action: DeviceAction): Promise<string> {
  if (!Capacitor.isNativePlatform()) return "Ye command sirf RB Assistant APK (Android phone) par chal sakti hai.";
  if (action.action_type === "VOICE_REPLY") return action.spoken_response;
  try {
    const result = await DeviceControl.runCommand(action);
    if (!result?.executed) return "Phone ne action confirm nahi kiya.";
    return result.note ?? `Phone ne confirm kiya: ${result.action} ho gaya.`;
  } catch (error) {
    return error instanceof Error ? error.message : "Device action nahi chal paya.";
  }
}
