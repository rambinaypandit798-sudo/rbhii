import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.rb.agent",
  appName: "RB Assistant",
  webDir: ".output/public",
  server: {
    androidScheme: "https",
  },
  plugins: {
    DeviceControl: {},
  },
};

export default config;
