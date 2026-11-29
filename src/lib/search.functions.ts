import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { searchInput } from "./places";

export const runPlacesSearch = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => searchInput.parse(input))
  .handler(async ({ data }) => {
    const { hasSearchAccess, isLocalRuntime } = await import("./access.server");
    const password = process.env['LOCALLIFT_ADMIN_PASSWORD'];
    const local = process.env['LOCALLIFT_LOCAL'] === "1";
    if (!await hasSearchAccess(password, local)) return {
      ok: false as const, code: password && password.length >= 12 ? "locked" as const : "configuration" as const,
      error: password && password.length >= 12 ? "Bitte Suchzugang entsperren." : "Suchzugang noch nicht eingerichtet: LOCALLIFT_ADMIN_PASSWORD sicher hinterlegen. Lokale Verwaltung bleibt verfügbar.",
    };
    try {
      const { searchPlaces } = await import("./places.server");
      const localKey = isLocalRuntime(local) ? process.env['GOOGLE_PLACES_API_KEY'] : undefined;
      const connectionKey = process.env['GOOGLE_MAPS_API_KEY'];
      const gatewayKey = process.env['LOVABLE_API_KEY'];
      const result = await searchPlaces(data, {
        ...(localKey ? { localKey } : {}), ...(connectionKey ? { connectionKey } : {}), ...(gatewayKey ? { gatewayKey } : {}),
      });
      return { ok: true as const, ...result };
    } catch (error) {
      return { ok: false as const, code: "search" as const, error: error instanceof Error && error.name !== "TypeError" && error.name !== "TimeoutError" ? error.message : "Google-Suche derzeit nicht erreichbar. Lokale Daten bleiben erhalten." };
    }
  });

export const unlockPlacesSearch = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ password: z.string().max(200) }).parse(input))
  .handler(async ({ data }) => {
    const { unlockSearch } = await import("./access.server");
    return { ok: await unlockSearch(data.password, process.env['LOCALLIFT_ADMIN_PASSWORD']) };
  });