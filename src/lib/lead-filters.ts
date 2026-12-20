import type { Lead } from "./builders";
import { phoneKind, telUrl, whatsappUrl } from "./phone";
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