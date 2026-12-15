// Tagesergebnis für die Weitergabe an die Firma: reine Auswertung der lokalen Anrufdaten.
import type { Lead } from "./builders";
import { STATUSES, callsOnDay, type CallState, type Status } from "./local-workspace";

export type DailyReport = { calls: number; contacts: number; byStatus: Partial<Record<Status, number>>; highlights: { name: string; city: string; status: Status; note: string; callbackAt: string }[] };
const HIGHLIGHT: Status[] = ["won", "interested", "demo_sent", "callback"];

/** Zählt nur Kontakte, die an diesem lokalen Kalendertag angerufen wurden. */
export function dailyReport(leads: Lead[], calls: Record<string, CallState>, day: Date): DailyReport {
  const key = day.toDateString();
  const worked = leads.filter((l) => (calls[l.id]?.callLog ?? []).some((ts) => new Date(ts).toDateString() === key));
  const byStatus: Partial<Record<Status, number>> = {};
  for (const l of worked) { const s = calls[l.id]?.status ?? "new"; byStatus[s] = (byStatus[s] ?? 0) + 1; }
  const highlights = worked.filter((l) => HIGHLIGHT.includes(calls[l.id]?.status ?? "new"))
    .sort((a, b) => HIGHLIGHT.indexOf(calls[a.id]?.status ?? "new") - HIGHLIGHT.indexOf(calls[b.id]?.status ?? "new"))
    .map((l) => ({ name: l.name, city: l.city, status: calls[l.id]?.status ?? "new", note: (calls[l.id]?.note ?? "").replace(/\s+/g, " ").trim(), callbackAt: calls[l.id]?.callbackAt ?? "" }));
  return { calls: callsOnDay(calls, day), contacts: worked.length, byStatus, highlights };
}

export function dailyReportText(report: DailyReport, dateLabel: string, tr: (text: string, values?: readonly unknown[]) => string): string {
  const label = (s: Status) => tr(STATUSES.find((x) => x.id === s)?.label ?? s);
  const counts = STATUSES.filter((s) => report.byStatus[s.id]).map((s) => `${label(s.id)}: ${report.byStatus[s.id]}`);
  return [
    tr("LocalLift – Tagesergebnis {0}", [dateLabel]),
    tr("{0} Anrufe · {1} Kontakte", [report.calls, report.contacts]),
    ...(counts.length ? [counts.join(" · ")] : []),
    ...(report.highlights.length ? ["", ...report.highlights.map((h) => `• ${label(h.status)}: ${h.name}${h.city ? ` (${h.city})` : ""}${h.callbackAt ? ` – ${h.callbackAt.replace("T", " ")}` : ""}${h.note ? ` – ${h.note}` : ""}`)] : []),
  ].join("\n");
}
