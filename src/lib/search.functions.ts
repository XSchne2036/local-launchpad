import { createServerFn } from "@tanstack/react-start";
import { searchInput } from "./places";

export const runPlacesSearch = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => searchInput.parse(input))
  .handler(async ({ data }) => {
    const { isLocalRuntime, reserveServerSearch, finishServerSearch } = await import("./access.server");
    const gatewayKey = process.env['LOVABLE_API_KEY'];
    const local = process.env['LOCALLIFT_LOCAL'] === "1";
    const reservation = reserveServerSearch();
    if (!reservation.allowed) return {
      ok: false as const, code: "cooldown" as const, retryAt: reservation.retryAt,
      error: "Suchpause aktiv. Bitte nach dem Countdown erneut suchen.",
    };
    try {
      const { searchPlaces } = await import("./places.server");
      const localKey = isLocalRuntime(local) ? process.env['GOOGLE_PLACES_API_KEY'] : undefined;
      const connectionKey = process.env['GOOGLE_MAPS_API_KEY'];
      const result = await searchPlaces(data, {
        ...(localKey ? { localKey } : {}), ...(connectionKey ? { connectionKey } : {}), ...(gatewayKey ? { gatewayKey } : {}),
      });
      if (result.quota && result.requests === 0) return {
        ok: false as const, code: "quota" as const, retryAt: result.quota.retryAt,
        error: "Stundenlimit erreicht: 10 von 10 Google-Abfragen dieser laufenden Instanz verbraucht. Bitte nach der Wartezeit erneut suchen.",
      };
      return { ok: true as const, ...result };
    } catch (error) {
      return { ok: false as const, code: "search" as const, error: error instanceof Error && error.name !== "TypeError" && error.name !== "TimeoutError" ? error.message : "Google-Suche derzeit nicht erreichbar. Lokale Daten bleiben erhalten." };
    } finally { finishServerSearch(); }
  });