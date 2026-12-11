import type { Lead } from "./builders";
import type { CallState } from "./local-workspace";

const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/** Excel-friendly CSV (UTF-8 BOM, semicolons) with one row per lead. */
export function leadsCsv(leads: Lead[], calls: Record<string, CallState>, t: (s: string) => string): string {
  const head = ["Firma", "Telefon", "Land", "Stadt", "Adresse", "Branche", "Website", "Status", "Rückruftermin", "Anrufe", "Letzter Anruf", "Kundenantwort", "Notiz"].map(t);
  const rows = leads.map((l) => {
    const c = calls[l.id];
    const log = c?.callLog ?? [];
    const web = l.website === undefined ? t("unbekannt") : l.website === null ? t("keine") : l.website;
    return [l.name, l.phone, l.region, l.city, l.address, l.category, web, c?.status ?? "new", c?.callbackAt?.replace("T", " "), log.length, log[log.length - 1]?.slice(0, 16).replace("T", " "), c?.customerResponse, c?.note];
  });
  return "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
}
