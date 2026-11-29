import { z } from "zod";

/** Structured device-command contract consumed by the Android native layer (Capacitor APK). */
export const DEVICE_ACTION_TYPES = ["OPEN_APP", "UI_AUTOMATION", "SEARCH", "VOICE_REPLY"] as const;

export const deviceActionSchema = z.object({
  thought: z.string().min(1),
  action_type: z.enum(DEVICE_ACTION_TYPES),
  package_name: z.string().min(1).optional(),
  query: z.string().min(1).optional(),
  spoken_response: z.string().min(1),
});

export type DeviceAction = z.infer<typeof deviceActionSchema>;

export function isDeviceAction(value: unknown): value is DeviceAction {
  return deviceActionSchema.safeParse(value).success;
}
