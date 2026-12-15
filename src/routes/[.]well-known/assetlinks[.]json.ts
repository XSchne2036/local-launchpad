import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { ANDROID_APPS, assetLinks } from "@/lib/twa";

// Öffentlicher Nachweis für Google Play, dass die Android-App zu dieser Domain gehört; enthält keine privaten Daten.
export const Route = createFileRoute("/.well-known/assetlinks.json")({
  server: {
    handlers: {
      GET: async () => new Response(JSON.stringify(assetLinks(ANDROID_APPS)), {
        headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" },
      }),
    },
  },
});
