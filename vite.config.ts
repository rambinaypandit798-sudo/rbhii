// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { liveVoiceDev } from "./live-vite-plugin";

export default defineConfig({
  // Relative asset paths so Capacitor loads local files without a blank screen.
  // Applied only to the Android build (CAPACITOR=1): on the web, a relative base
  // breaks server calls such as AI replies.
  vite: { plugins: [liveVoiceDev()], ...(process.env["CAPACITOR"] === "1" ? { base: "./" } : {}) },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    // SPA mode for the Capacitor APK build: prerender a static index.html
    // into .output/public so `npx cap sync` has an entry page to copy.
    // Without this, the SSR build emits only assets + server code, no index.html.
    spa: { enabled: true, prerender: { outputPath: "/index.html" } },
  },
});
