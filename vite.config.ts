import { loadEnv, type ConfigEnv } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

// The shared config bundles deployment dependencies in Lovable and keeps
// ordinary Vite development/builds outside Lovable independent of hosting.
export default async (env: ConfigEnv) => {
  const { mode } = env;
  // Private local configuration is server-only, never exposed as VITE_*.
  const legacy = loadEnv(mode, `${process.cwd()}/backend`, "");
  const local = loadEnv(mode, process.cwd(), "");
  for (const name of ["GOOGLE_PLACES_API_KEY", "LOCALLIFT_LOCAL", "LOCALLIFT_DATA_DIR"]) {
    const value = process.env[name] ?? local[name] ?? legacy[name];
    if (value) process.env[name] = value;
  }
  return defineConfig({
    tanstackStart: { server: { entry: "server" } },
    vite: {
      plugins: [
        // Offline app shell for the published site; registration lives in src/lib/pwa.ts only.
        VitePWA({
          strategies: "generateSW",
          registerType: "autoUpdate",
          injectRegister: null,
          filename: "sw.js",
          outDir: "dist/client",
          manifest: false,
          devOptions: { enabled: false },
          workbox: {
            navigateFallback: null,
            cleanupOutdatedCaches: true,
            globPatterns: ["**/*.{js,css,png,jpg,jpeg,webp,svg,ico,woff2,webmanifest}"],
            runtimeCaching: [
              {
                urlPattern: ({ request, url }) => request.mode === "navigate" && !url.pathname.startsWith("/~oauth"),
                handler: "NetworkFirst",
                options: { networkTimeoutSeconds: 4, matchOptions: { ignoreSearch: true } },
              },
              {
                urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/__l5e/assets-v1/"),
                handler: "CacheFirst",
              },
            ],
          },
        }),
      ],
      server: {
        allowedHosts: true,
        host: "0.0.0.0",
        port: 5000,
      },
      resolve: {
        dedupe: ["react", "react-dom", "@tanstack/react-start", "@tanstack/react-router"],
      },
    },
  })(env);
};
