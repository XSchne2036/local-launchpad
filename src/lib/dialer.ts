import type { Lead } from "./builders";
import type { CallState } from "./local-workspace";

/** Closed leads never enter the runner; callbacks are eligible only inside the reminder window. */
export function dialerQueue(leads: Lead[], calls: Record<string, CallState>, now: Date, skipped: string[] = []): Lead[] {
  const limit = now.getTime() + 3600000;
  const skippedSet = new Set(skipped);
  const entries: { lead: Lead; skipped: number; at: number }[] = [];
  for (const lead of leads) {
    const call = calls[lead.id];
    if (call?.status === "won" || call?.status === "rejected") continue;
    let at = Infinity;
    if (call?.callbackAt) {
      at = new Date(call.callbackAt).getTime();
      if (!Number.isFinite(at) || at > limit) continue;
    }
    entries.push({ lead, skipped: skippedSet.has(lead.id) ? 1 : 0, at });
  }
  entries.sort((a, b) => (a.skipped - b.skipped) || (a.at - b.at));
  return entries.map((e) => e.lead);
}

/** Advance from the submitted lead, avoiding a repeated visit until the session is restarted. */
export function nextDialerLead(queue: Lead[], currentId: string, completed: string[]): string | null {
  const done = new Set(completed);
  for (const lead of queue) {
    if (lead.id !== currentId && !done.has(lead.id)) return lead.id;
  }
  return null;
}