import { loadEnv, type ConfigEnv } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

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
