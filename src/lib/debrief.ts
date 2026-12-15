// Sprach-Debrief nach dem Anruf: reine, client-sichere Logik (Prompt, Prüfung, Übernahme).
import type { CallState, Status } from "./local-workspace";

export const DEBRIEF_STATUSES = ["no_answer", "callback", "interested", "demo_sent", "rejected", "won"] as const satisfies readonly Status[];
export type DebriefStatus = (typeof DEBRIEF_STATUSES)[number];
export type Debrief = { status: DebriefStatus; note: string; customerResponse: string; callbackAt: string; question: string; transcript: string };

/** Unter 1 KB ist eine Aufnahme leer; die Obergrenze hält 2 Minuten Sprache sicher unter dem Anfragelimit. */
export const MIN_AUDIO_BYTES = 1024;
export const MAX_AUDIO_BYTES = 4_000_000;
export const MAX_RECORD_SECONDS = 120;
const LOCAL_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** Lokale Gerätezeit im Format der Rückruf-Felder (datetime-local). */
export function localTime(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function debriefPrompt(input: { transcript: string; leadName: string; nowLocal: string; locale: "en" | "de" }): string {
  return [
    "Du wertest die gesprochene Zusammenfassung eines Telefonverkäufers direkt nach einem Akquise-Anruf aus.",
    `Kunde: ${input.leadName}. Aktuelle Ortszeit des Anrufers: ${input.nowLocal}.`,
    `Antworte in dieser Sprache: ${input.locale === "de" ? "Deutsch" : "English"}.`,
    "status: no_answer = niemand erreicht, callback = Rückruf vereinbart oder später erneut versuchen, interested = Interesse, demo_sent = Vorschau/Link gesendet, rejected = Absage, won = Auftrag erteilt.",
    "note: kurze sachliche Notiz für den nächsten Anruf (Ansprechpartner, Bedarf, Vereinbartes). customerResponse: was der Kunde gesagt hat, in einem Satz.",
    "callbackAt: vereinbarter Termin als YYYY-MM-DDTHH:mm in der Ortszeit des Anrufers, sonst leerer Text. Rechne Angaben wie „morgen um zehn“ aus der aktuellen Ortszeit um.",
    "question: genau eine kurze Rückfrage, wenn eine wichtige Angabe fehlt (z. B. Uhrzeit des Rückrufs, Name des Ansprechpartners), sonst leerer Text.",
    "Erfinde nichts. Was nicht gesagt wurde, bleibt leer.",
    `Gesprochene Zusammenfassung:\n${input.transcript}`,
  ].join("\n");
}

/** Prüft die KI-Antwort; ein Termin gilt nur im richtigen Format und in der Zukunft. */
export function parseDebrief(text: string, transcript: string, nowLocal: string): Debrief | null {
  try {
    const v = JSON.parse(text) as Record<string, unknown>;
    const status = DEBRIEF_STATUSES.find((s) => s === v["status"]);
    if (!status || typeof v["note"] !== "string") return null;
    const at = typeof v["callbackAt"] === "string" ? v["callbackAt"].trim() : "";
    return {
      status, note: v["note"].trim(),
      customerResponse: typeof v["customerResponse"] === "string" ? v["customerResponse"].trim() : "",
      callbackAt: LOCAL_TIME.test(at) && !Number.isNaN(new Date(at).getTime()) && at > nowLocal ? at : "",
      question: typeof v["question"] === "string" ? v["question"].trim() : "",
      transcript,
    };
  } catch { return null; }
}

/** Hängt die neue Notiz an; vorhandene Notizen und Kundenantworten gehen nie verloren. */
export function applyDebrief(st: CallState | undefined, d: Pick<Debrief, "note" | "customerResponse">): Partial<CallState> {
  return {
    note: [st?.note ?? "", d.note].filter((x) => x.trim()).join("\n"),
    ...(d.customerResponse ? { customerResponse: d.customerResponse } : {}),
  };
}
