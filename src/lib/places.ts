import { z } from "zod";
import { COUNTRIES, normalizePhone, telUrl } from "./phone";
import type { Lead } from "./builders";

export const searchInput = z.object({
  query: z.string().trim().min(1).max(200),
  region: z.string().refine((code) => COUNTRIES.some((country) => country.code === code)),
  pages: z.number().int().min(1).max(5),
  noWeb: z.boolean(),
  onlyPhone: z.boolean().optional(),
});

const place = z.object({
  id: z.string(), displayName: z.object({ text: z.string() }).optional(),
  formattedAddress: z.string().optional(), primaryType: z.string().optional(),
  nationalPhoneNumber: z.string().optional(), internationalPhoneNumber: z.string().optional(),
  websiteUri: z.string().optional(), rating: z.number().optional(),
  userRatingCount: z.number().optional(), googleMapsUri: z.string().optional(),
  businessStatus: z.string().optional(),
});
export const placesResponse = z.object({ places: z.array(place).default([]), nextPageToken: z.string().optional() });
export type Place = z.infer<typeof place>;

export function placesToLeads(places: Place[], input: z.infer<typeof searchInput>): Lead[] {
  const unique = new Map<string, Place>();
  for (const item of places) unique.set(item.id, item);
  return [...unique.values()]
    .filter((item) => (!input.noWeb || !item.websiteUri) && (!item.businessStatus || item.businessStatus === "OPERATIONAL"))
    .map((item) => ({
      id: item.id, name: item.displayName?.text ?? "", category: (item.primaryType ?? "Unternehmen").replace(/_/g, " "),
      city: input.query.split(/\s+in\s+/i).pop() ?? "", address: item.formattedAddress ?? "",
      phone: normalizePhone(item.internationalPhoneNumber ?? item.nationalPhoneNumber, input.region),
      website: item.websiteUri?.trim() || null,
      rating: item.rating ?? null, rating_count: item.userRatingCount ?? null,
      google_maps_uri: item.googleMapsUri ?? null, region: input.region,
    }))
    .filter((lead) => !input.onlyPhone || !!telUrl(lead.phone, lead.region));
}

/** Old Python JSON rows remain importable; no Python process is needed. */
export function legacyLeads(value: unknown): Lead[] {
  if (!Array.isArray(value)) throw new Error("Die Datei muss eine Liste von Leads enthalten.");
  return value.flatMap((row: unknown) => {
    if (!row || typeof row !== "object" || Array.isArray(row)) return [];
    const r = row as Record<string, unknown>;
    if (typeof r['id'] !== "string" || typeof r['name'] !== "string") return [];
    const region = typeof r['region_code'] === "string" ? r['region_code'] : typeof r['region'] === "string" ? r['region'] : "DE";
    return [{ id: r['id'], name: r['name'], category: String(r['category'] ?? r['primary_type'] ?? "Unternehmen").replace(/_/g, " "),
      city: String(r['city'] ?? r['source_query'] ?? "").split(" in ").pop() ?? "", address: String(r['address'] ?? ""),
      phone: normalizePhone(typeof r['phone'] === "string" ? r['phone'] : null, region),
      email: typeof r['email'] === "string" ? r['email'] : null, region,
      ...(typeof r['website'] === "string" ? { website: r['website'].trim() || null } : r['website'] === null ? { website: null } : {}),
      rating: typeof r['rating'] === "number" ? r['rating'] : null,
      rating_count: typeof r['rating_count'] === "number" ? r['rating_count'] : null,
      google_maps_uri: typeof r['google_maps_uri'] === "string" ? r['google_maps_uri'] : null,
    }];
  });
}