import { describe, expect, it } from "vitest";
import { applyDebrief, debriefPrompt, localTime, parseDebrief } from "@/lib/debrief";

const now = "2026-12-15T19:30";
const answer = (o: object) => JSON.stringify({ status: "callback", note: "Chef heißt Herr Banda", customerResponse: "Will ein Angebot", callbackAt: "2026-12-18T10:00", question: "", ...o });

describe("Sprach-Debrief", () => {
  it("übernimmt Status, Notiz und einen zukünftigen Rückruftermin", () => {
    const d = parseDebrief(answer({}), "gesprochen", now);
    expect(d).toMatchObject({ status: "callback", note: "Chef heißt Herr Banda", callbackAt: "2026-12-18T10:00", transcript: "gesprochen" });
  });
  it("verwirft vergangene oder falsch formatierte Termine", () => {
    expect(parseDebrief(answer({ callbackAt: "2026-12-15T09:00" }), "", now)?.callbackAt).toBe("");
    expect(parseDebrief(answer({ callbackAt: "Freitag 10 Uhr" }), "", now)?.callbackAt).toBe("");
  });
  it("lehnt unbekannte Ergebnisse und kaputte Antworten ab", () => {
    expect(parseDebrief(answer({ status: "new" }), "", now)).toBeNull();
    expect(parseDebrief("kein json", "", now)).toBeNull();
  });
  it("hängt die Notiz an und behält vorhandene Angaben", () => {
    expect(applyDebrief({ status: "new", note: "Alt", customerResponse: "Früher" }, { note: "Neu", customerResponse: "" })).toEqual({ note: "Alt\nNeu" });
    expect(applyDebrief(undefined, { note: "Neu", customerResponse: "Ja" })).toEqual({ note: "Neu", customerResponse: "Ja" });
  });
  it("gibt der KI die Ortszeit des Anrufers mit", () => {
    expect(debriefPrompt({ transcript: "morgen um zehn", leadName: "Kafue Motors", nowLocal: now, locale: "en" })).toContain(now);
    expect(localTime(new Date(2026, 11, 15, 9, 5))).toBe("2026-12-15T09:05");
  });
});
