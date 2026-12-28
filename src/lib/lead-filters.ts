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

/** Durchsucht Firmenname, Stadt, Branche, Adresse, Telefon (auch ohne Leerzeichen), E-Mail, Website, Notiz, Kundenantwort und Rückruftermin. */
export function matchesLeadQuery(lead: Lead, call: CallState | undefined, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;
  const tokens = trimmed.split(/\s+/);
  const hay = `${lead.name} ${lead.city} ${lead.category} ${lead.address} ${lead.phone ?? ""} ${lead.email ?? ""} ${lead.website ?? ""} ${call?.note ?? ""} ${call?.customerResponse ?? ""} ${call?.callbackAt ?? ""}`.toLowerCase();
  let phoneDigits: string | null = null;
  return tokens.every((token) => {
    if (hay.includes(token)) return true;
    const digits = token.replace(/\D/g, "");
    if (digits.length < 3 || !lead.phone) return false;
    if (phoneDigits === null) {
      const rawDigits = lead.phone.replace(/\D/g, "");
      const e164Digits = (normalizePhone(lead.phone, lead.region) ?? "").replace(/\D/g, "");
      phoneDigits = `${rawDigits} ${e164Digits}`;
    }
    return phoneDigits.includes(digits);
  });
}