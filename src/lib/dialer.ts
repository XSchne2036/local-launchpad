import type { Lead } from "./builders";
import type { CallState } from "./local-workspace";

/** Closed leads never enter the runner; callbacks are eligible only inside the reminder window. */
export function dialerQueue(leads: Lead[], calls: Record<string, CallState>, now: Date, skipped: string[] = []): Lead[] {
  return leads.filter((lead) => {
    const call = calls[lead.id];
    if (call?.status === "won" || call?.status === "rejected") return false;
    if (call?.callbackAt) {
      const at = new Date(call.callbackAt).getTime();
      if (!Number.isFinite(at) || at > now.getTime() + 3600000) return false;
    }
    return true;
  }).sort((a, b) => {
    const skippedDifference = Number(skipped.includes(a.id)) - Number(skipped.includes(b.id));
    if (skippedDifference) return skippedDifference;
    const time = (lead: Lead) => calls[lead.id]?.callbackAt ? new Date(calls[lead.id]!.callbackAt!).getTime() : Infinity;
    return time(a) - time(b);
  });
}

/** Advance from the submitted lead, avoiding a repeated visit until the session is restarted. */
export function nextDialerLead(queue: Lead[], currentId: string, completed: string[]): string | null {
  const remaining = queue.filter((lead) => lead.id !== currentId && !completed.includes(lead.id));
  return remaining[0]?.id ?? null;
}