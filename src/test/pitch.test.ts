import { describe, expect, it } from "vitest";
import { parsePitch, pitchPrompt, DEFAULT_CAMPAIGN } from "@/lib/pitch";
import { loadWorkspace } from "@/lib/local-workspace";

const lead = { id: "1", name: "Metallbau Krause", category: "Metallbau", city: "Dortmund", address: "Hafenstr. 1", phone: null, region: "DE" };

describe("KI-Pitch", () => {
  it("nimmt die Kampagnen-Produkte und Nachfass-Notizen in den Prompt", () => {
    const p = pitchPrompt(lead, { status: "callback", note: "Will Balkoneditor sehen" }, DEFAULT_CAMPAIGN, "de");
    expect(p).toContain("balkoneditor.de");
    expect(p).toContain("Nachfass");
    expect(p).toContain("Will Balkoneditor sehen");
  });
  it("nennt bei Erstkontakt Kaltakquise", () => {
    expect(pitchPrompt(lead, undefined, DEFAULT_CAMPAIGN, "de")).toContain("Kaltakquise");
  });
  it("lehnt ungültige KI-Antworten ab", () => {
    expect(parsePitch("kein json", new Date())).toBeNull();
    expect(parsePitch('{"opener":"Hallo","objections":[{"q":"Teuer","a":"Kostenlos testen"}]}', new Date())?.objections).toHaveLength(1);
  });
  it("behält den gespeicherten Pitch beim Laden", () => {
    const aiPitch = { opener: "Hallo", objections: [], generatedAt: "2026-01-01T00:00:00.000Z" };
    const raw = JSON.stringify({ version: 1, leads: [], calls: { x: { status: "new", note: "", aiPitch } }, dirty: [], searches: [] });
    const ws = loadWorkspace({ getItem: () => raw, setItem: () => {} });
    expect(ws.calls["x"]?.aiPitch?.opener).toBe("Hallo");
  });
});
