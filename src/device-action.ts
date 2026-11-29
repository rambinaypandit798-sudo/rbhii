import { z } from "zod";

/**
 * Structured device-command contract consumed by the Android native layer (Capacitor APK).
 *
 * Ram's rule for calls: "Call Papa" bolo to khud number dial nahi karna padega.
 * Agent pehle Hindi mein poochta hai — "Papa ko call karun?" — Ram "Haan" bolega,
 * tabhi APK direct call lagata hai (ACTION_CALL, CALL_PHONE permission se).
 * "Papa" ka number contacts se milta hai (READ_CONTACTS permission se).
 * Agent kabhi ye nahi kahega ki call lag gayi jab tak phone khud confirm na kare.
 */
export const DEVICE_ACTION_TYPES = [
  "OPEN_APP",
  "CALL",
  "UI_AUTOMATION",
  "SEARCH",
  "VOICE_REPLY",
] as const;

export const deviceActionSchema = z.object({
  thought: z.string().min(1),
  action_type: z.enum(DEVICE_ACTION_TYPES),
  // App to open: package name when known, e.g. com.whatsapp, else app_name.
  package_name: z.string().min(1).optional(),
  app_name: z.string().min(1).optional(),
  // Call target: phone number when known, else contact name to search, e.g. "Papa".
  phone_number: z.string().min(1).optional(),
  contact_name: z.string().min(1).optional(),
  query: z.string().min(1).optional(),
  spoken_response: z.string().min(1),
});

export type DeviceAction = z.infer<typeof deviceActionSchema>;

export function isDeviceAction(value: unknown): value is DeviceAction {
  return deviceActionSchema.safeParse(value).success;
}

/** Common apps Ram can open by name — package is used only when it matches. */
export const KNOWN_APPS: Record<string, string> = {
  whatsapp: "com.whatsapp",
  youtube: "com.google.android.youtube",
  chrome: "com.android.chrome",
  gmail: "com.google.android.gm",
  maps: "com.google.android.apps.maps",
  camera: "com.android.camera",
  gallery: "com.google.android.apps.photos",
  settings: "com.android.settings",
  telegram: "org.telegram.messenger",
  instagram: "com.instagram.android",
  facebook: "com.facebook.katana",
  spotify: "com.spotify.music",
  paytm: "net.one97.paytm",
  phonepe: "com.phonepe.app",
  gpay: "com.google.android.apps.nbu.paisa.user",
};
