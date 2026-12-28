import type { Lead } from "./builders";
import { normalizePhone, phoneKind, telUrl, whatsappUrl } from "./phone";
import type { CallState, Status } from "./local-workspace";

export type LeadFilter = "all" | "callbacks" | "phone" | "whatsapp" | "no_website" | Status;
export const hasCallLink = (lead: Lead) => !!telUrl(lead.phone, lead.region);
/** Wie die grüne WhatsApp-Taste im Dialer: wählbare Nummer, die kein Festnetz ist. */
export const hasWhatsApp = (lead: Lead) => !!whatsappUrl(lead.phone, lead.region) && phoneKind(lead.phone, lead.region) !== "landline";
export const hasNoWebsite = (lead: Lead) => lead.website === null || lead.website === "";
export function matchesLeadFilter(lead: Lead, call: CallState | undefined, filter: LeadFilter) {
  if (filter === "all") return true;
  if (filter === "callbacks") return !!call?.callbackAt;
  if (filter === "phone") return hasCallLink(lead);
  if (filter === "whatsapp") return hasWhatsApp(lead);
  if (filter === "no_website") return hasNoWebsite(lead);
  return (call?.status ?? "new") === filter;
}

export type ParsedLeadQuery = {
  tokens: readonly { text: string; digits: string | null }[];
};

export type LeadSearchEntry = {
  hay: string;
  phone: string | null;
  region: string;
  phoneDigits: string | null;
};

export function parseLeadQuery(query: string): ParsedLeadQuery | null {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return null;
  const tokens = trimmed.split(/\s+/).map((text) => {
    const digits = text.replace(/\D/g, "");
    return { text, digits: digits.length >= 3 ? digits : null };
  });
  return { tokens };
}

export function buildLeadSearchEntry(lead: Lead, call: CallState | undefined): LeadSearchEntry {
  return {
    hay: `${lead.name} ${lead.city} ${lead.category} ${lead.address} ${lead.phone ?? ""} ${lead.email ?? ""} ${lead.website ?? ""} ${call?.note ?? ""} ${call?.customerResponse ?? ""} ${call?.callbackAt ?? ""}`.toLowerCase(),
    phone: lead.phone ?? null,
    region: lead.region,
    phoneDigits: null,
  };
}

export function matchesSearchEntry(entry: LeadSearchEntry | undefined, parsed: ParsedLeadQuery | null): boolean {
  if (!parsed) return true;
  if (!entry) return false;
  for (const token of parsed.tokens) {
    if (entry.hay.includes(token.text)) continue;
    if (!token.digits || !entry.phone) return false;
    if (entry.phoneDigits === null) {
      const rawDigits = entry.phone.replace(/\D/g, "");
      const e164Digits = (normalizePhone(entry.phone, entry.region) ?? "").replace(/\D/g, "");
      entry.phoneDigits = `${rawDigits} ${e164Digits}`;
    }
    if (!entry.phoneDigits.includes(token.digits)) return false;
  }
  return true;
}

/** Durchsucht Firmenname, Stadt, Branche, Adresse, Telefon (auch ohne Leerzeichen), E-Mail, Website, Notiz, Kundenantwort und Rückruftermin. */
export function matchesLeadQuery(lead: Lead, call: CallState | undefined, query: string): boolean {
  const parsed = parseLeadQuery(query);
  if (!parsed) return true;
  return matchesSearchEntry(buildLeadSearchEntry(lead, call), parsed);
}