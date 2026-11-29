import { createServerFn } from "@tanstack/react-start";
import { searchInput } from "./places";

export const preparePlacesSearch = createServerFn({ method: "POST" })
  .handler(async () => {
    const { startSearchSession } = await import("./access.server");
    const ok = await startSearchSession(process.env['LOVABLE_API_KEY'], process.env['LOCALLIFT_LOCAL'] === "1");
    return { ok, error: ok ? "" : "Google-Suche noch nicht eingerichtet. Google Maps verbinden; lokale Verwaltung bleibt verfügbar." };
  });

export const runPlacesSearch = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => searchInput.parse(input))
  .handler(async ({ data }) => {
    const { hasSearchAccess, isLocalRuntime, reserveServerSearch, finishServerSearch } = await import("./access.server");
    const gatewayKey = process.env['LOVABLE_API_KEY'];
    const local = process.env['LOCALLIFT_LOCAL'] === "1";
    if (!await hasSearchAccess(gatewayKey, local)) return {
      ok: false as const, code: "session" as const,
      error: "Suchsitzung nicht verfügbar. Bitte Suche erneut starten; keine Anmeldung erforderlich.",
    };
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