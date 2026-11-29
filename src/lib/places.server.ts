import { placesResponse, placesToLeads, type Place, type searchInput } from "./places";
import type { z } from "zod";
import { reserveGoogleRequest } from "./search-quota.server";

type Credentials = { localKey?: string; connectionKey?: string; gatewayKey?: string };
const FIELD_MASK = "places.id,places.displayName,places.formattedAddress,places.primaryType,places.websiteUri,places.nationalPhoneNumber,places.internationalPhoneNumber,places.rating,places.userRatingCount,places.businessStatus,places.googleMapsUri,nextPageToken";

export async function searchPlaces(input: z.infer<typeof searchInput>, credentials: Credentials) {
  const direct = Boolean(credentials.localKey);
  if (!direct && (!credentials.connectionKey || !credentials.gatewayKey)) {
    throw new Error("Google-Suche noch nicht eingerichtet. Google Maps verbinden oder auf dem Laptop GOOGLE_PLACES_API_KEY hinterlegen.");
  }
  const headers = new Headers({ "Content-Type": "application/json", "X-Goog-FieldMask": FIELD_MASK });
  if (direct && credentials.localKey) headers.set("X-Goog-Api-Key", credentials.localKey);
  else {
    headers.set("Authorization", `Bearer ${credentials.gatewayKey}`);
    headers.set("X-Connection-Api-Key", credentials.connectionKey ?? "");
  }
  const url = direct ? "https://places.googleapis.com/v1/places:searchText" : "https://connector-gateway.lovable.dev/google_maps/places/v1/places:searchText";
  const collected: Place[] = [];
  let pageToken: string | undefined;
  let requests = 0;
  let quota: { retryAt: number; used: number; limit: number } | null = null;
  for (let page = 0; page < input.pages; page++) {
    const reservation = reserveGoogleRequest();
    if (!reservation.allowed) {
      quota = { retryAt: reservation.retryAt, used: reservation.used, limit: reservation.limit };
      break;
    }
    requests++;
    const response = await fetch(url, {
      method: "POST", headers, signal: AbortSignal.timeout(30000),
      body: JSON.stringify({ textQuery: input.query, regionCode: input.region, pageSize: 20,
        languageCode: ["DE", "AT", "CH", "LI", "LU"].includes(input.region) ? "de" : input.region === "ID" ? "id" : "en",
        ...(pageToken ? { pageToken } : {}),
      }),
    });
    if (response.status === 403) {
      const body: unknown = await response.json().catch(() => null);
      const details = body && typeof body === "object" && "error" in body ? JSON.stringify(body.error) : "";
      if (details.includes("API_KEY_HTTP_REFERRER_BLOCKED")) throw new Error("Google verweigert den Suchzugang: Der serverseitige Schlüssel darf keine Website-Beschränkung haben; IP-Beschränkungen verwenden.");
      if (details.includes("API_KEY_SERVICE_BLOCKED")) throw new Error("Google verweigert den Suchzugang: Places API (New) für den Schlüssel freigeben.");
      throw new Error("Google hat die Suche abgelehnt (403). Freigaben des serverseitigen Google-Schlüssels prüfen.");
    }
    if (!response.ok) throw new Error(response.status === 429 ? "Google-Suchlimit erreicht. Bitte später erneut suchen." : `Google-Suche nicht ausgeführt (${response.status}). Google-Freigaben und Abrechnung prüfen.`);
    const result = placesResponse.parse(await response.json());
    collected.push(...result.places);
    pageToken = result.nextPageToken;
    if (!pageToken) break;
  }
  return { total: new Set(collected.map((item) => item.id)).size, leads: placesToLeads(collected, input), requests, quota };
}