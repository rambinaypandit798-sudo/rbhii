import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.rb.agent",
  appName: "RB Assistant",
  webDir: ".output/public",
  server: {
    // Served from the Lovable preview origin in dev; the APK bundles dist in release.
    androidScheme: "https",
  },
  plugins: {
    DeviceControl: {},
  },
};

export default config;
