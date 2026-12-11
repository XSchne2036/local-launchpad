import type { Lead } from "./builders";
import { telUrl } from "./phone";
import type { CallState, Status } from "./local-workspace";

export type LeadFilter = "all" | "callbacks" | "phone" | "no_website" | Status;
export const hasCallLink = (lead: Lead) => !!telUrl(lead.phone, lead.region);
export const hasNoWebsite = (lead: Lead) => lead.website === null || lead.website === "";
export function matchesLeadFilter(lead: Lead, call: CallState | undefined, filter: LeadFilter) {
  if (filter === "all") return true;
  if (filter === "callbacks") return !!call?.callbackAt;
  if (filter === "phone") return hasCallLink(lead);
  if (filter === "no_website") return hasNoWebsite(lead);
  return (call?.status ?? "new") === filter;
}