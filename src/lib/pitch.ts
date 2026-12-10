// Kampagnen-Vorgaben und KI-Pitch: reine, client-sichere Logik (Prompt, Parsing, Speicherung).
import type { Lead } from "./builders";
import type { CallState } from "./local-workspace";

export type Campaign = { products: string; hook: string };
export type AiPitch = { opener: string; objections: { q: string; a: string }[]; generatedAt: string };

const KEY = "ll-campaign-v1";
export const DEFAULT_CAMPAIGN: Campaign = {
  products: "Balkoneditor von balkoneditor.de – 3D-Konfigurator, mit dem Endkunden ihren Balkon selbst planen; ideal für Metallbauer, Schlosser, Balkonbauer.\nWebsite von MrErmin (mrermin.de) – moderne, mobile Firmen-Website für Betriebe ohne eigenen Webauftritt.",
  hook: "",
};

type StorageAccess = Pick<Storage, "getItem" | "setItem">;
export function loadCampaign(storage: StorageAccess): Campaign {
  try {
    const v: unknown = JSON.parse(storage.getItem(KEY) || "null");
    if (v && typeof v === "object" && typeof (v as Campaign).products === "string" && typeof (v as Campaign).hook === "string")
      return { products: (v as Campaign).products, hook: (v as Campaign).hook };
  } catch { /* defekte Daten ignorieren */ }
  return DEFAULT_CAMPAIGN;
}
export function saveCampaign(storage: StorageAccess, c: Campaign) { storage.setItem(KEY, JSON.stringify(c)); }

export function pitchPrompt(lead: Lead, call: CallState | undefined, campaign: Campaign, locale: "en" | "de"): string {
  const lang = locale === "de" ? "Deutsch (Sie-Form)" : "English";
  return [
    `Du bist Verkaufscoach für Telefonakquise. Schreibe für den Anrufer einen kurzen, natürlichen Gesprächseinstieg (max. 4 Sätze) und 3 passende Einwandbehandlungen. Sprache: ${lang}.`,
    `Was wir verkaufen:\n${campaign.products}`,
    campaign.hook ? `Aktuelle Aktion/Hook: ${campaign.hook}` : "",
    `Wähle das Produkt bzw. die Kombination, die zu diesem Kunden am besten passt. Erfinde keine Fakten, Preise oder Namen.`,
    `Kunde: ${lead.name}, Branche: ${lead.category}, Ort: ${lead.city}, Adresse: ${lead.address}.`,
    lead.rating ? `Google-Bewertung: ${lead.rating} Sterne aus ${lead.rating_count ?? 0} Bewertungen.` : "",
    call && call.status !== "new" ? `Bisheriger Status: ${call.status}. Dies ist ein Nachfass-/Folgeanruf – beziehe dich auf das letzte Gespräch.` : "Dies ist ein Erstkontakt (Kaltakquise).",
    call?.note ? `Notizen des Anrufers: ${call.note}` : "",
    call?.customerResponse ? `Letzte Kundenantwort: ${call.customerResponse}` : "",
    call?.status === "won" ? "Der Kunde hat bereits gekauft – schlage ggf. das jeweils andere Produkt als Ergänzung vor, ohne Bereits-Gekauftes erneut anzubieten." : "",
  ].filter(Boolean).join("\n");
}

export function parsePitch(text: string, now: Date): AiPitch | null {
  try {
    const v = JSON.parse(text) as { opener?: unknown; objections?: unknown };
    if (typeof v.opener !== "string" || !Array.isArray(v.objections)) return null;
    const objections = v.objections.flatMap((o: unknown) => {
      const r = o as { q?: unknown; a?: unknown };
      return o && typeof r.q === "string" && typeof r.a === "string" ? [{ q: r.q, a: r.a }] : [];
    });
    return { opener: v.opener, objections, generatedAt: now.toISOString() };
  } catch { return null; }
}
