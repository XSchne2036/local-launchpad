import { describe, expect, it, vi } from "vitest";
import { loadWorkspace, saveWorkspace, updateCall, queueSearch, mergeRemote, requestJson, editLead, deleteLead, recordCall, callsOnDay, type Workspace } from "../lib/local-workspace";

const lead = { id: "real-1", name: "Testbetrieb", category: "Friseur", city: "Berlin", address: "Berlin", phone: "03012345", region: "DE" };
const base: Workspace = { version: 1, leads: [lead], calls: {}, dirty: [], searches: [] };
function memoryStorage() {
  const entries = new Map<string, string>();
  return { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); } };
}
describe("Lokaler Offline-Betrieb", () => {
  it("speichert Kundenantwort pro Eintrag und erhält sie beim Abgleich", () => {
    const storage = memoryStorage();
    saveWorkspace(storage, updateCall(base, lead.id, { customerResponse: "Bitte Angebot schicken" }));
    const loaded = loadWorkspace(storage);
    expect(mergeRemote({ ...loaded, dirty: [] }, [lead], { [lead.id]: { status: "new", note: "" } }).calls[lead.id]?.customerResponse).toBe("Bitte Angebot schicken");
  });
  it("speichert Rückrufdatum und Uhrzeit unverändert nach Neustart", () => {
    const storage = memoryStorage();
    saveWorkspace(storage, updateCall(base, lead.id, { callbackAt: "2026-12-01T14:30" }));
    expect(loadWorkspace(storage).calls[lead.id]?.callbackAt).toBe("2026-12-01T14:30");
  });
  it("erhält geänderte Firmendaten nach Neustart und Abgleich", () => {
    const storage = memoryStorage();
    saveWorkspace(storage, editLead(base, { ...lead, name: "Neuer Firmenname", phone: "01711234567" }));
    expect(mergeRemote(loadWorkspace(storage), [lead], {}).leads[0]?.name).toBe("Neuer Firmenname");
    expect(loadWorkspace(storage).leads[0]?.phone).toBe("01711234567");
  });
  it("löscht den Eintrag samt Gesprächsdaten dauerhaft aus der lokalen Liste", () => {
    const storage = memoryStorage();
    saveWorkspace(storage, deleteLead(updateCall(base, lead.id, { note: "alt" }), lead.id));
    const loaded = mergeRemote(loadWorkspace(storage), [lead], { [lead.id]: { status: "new", note: "alt" } });
    expect(loaded.leads).toEqual([]);
    expect(loaded.calls[lead.id]).toBeUndefined();
    expect(loaded.dirty).toEqual([]);
  });
  it("erhält Leads, Status und Notizen nach einem Neustart ohne Netz", () => {
    const storage = memoryStorage();
    saveWorkspace(storage, updateCall(base, "real-1", { status: "callback", note: "Montag 10 Uhr" }));
    const loaded = loadWorkspace(storage);
    expect(loaded.leads).toEqual([lead]);
    expect(loaded.calls["real-1"]).toEqual({ status: "callback", note: "Montag 10 Uhr" });
    expect(loaded.dirty).toEqual(["real-1"]);
  });
  it("speichert nicht ausführbare Suchaufträge ohne Unternehmen zu erfinden", () => {
    const job = { query: "Friseur in Berlin", region: "DE", pages: 2, noWeb: true };
    const next = queueSearch(queueSearch(base, job), job);
    expect(next.searches).toEqual([job]);
    expect(next.leads).toEqual([lead]);
  });
  it("kontaktiert keinen externen Dienst ohne Internet", async () => {
    const fetcher = vi.fn();
    await expect(requestJson("https://example.test", {}, false, fetcher)).rejects.toThrow("Keine Internetverbindung");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("behält lokale Änderungen und Leads beim manuellen Einlesen", () => {
    const local = updateCall(base, "real-1", { note: "Nicht überschreiben" });
    const merged = mergeRemote(local, [], { "real-1": { status: "new", note: "alt" } });
    expect(merged.leads).toEqual([lead]);
    expect(merged.calls["real-1"]?.note).toBe("Nicht überschreiben");
  });
  it("meldet gesperrten Speicher statt erfolgreichen Speicherns", () => {
    expect(saveWorkspace({ getItem: () => null, setItem: () => { throw new Error("voll"); } }, base)).toBe(false);
  });
});describe("Gesprächszähler", () => {
  it("zählt jeden Klick auf die Rufnummer und Anrufe von heute", () => {
    const now = new Date("2026-12-10T10:00:00");
    let ws = recordCall(base, lead.id, now);
    ws = recordCall(ws, lead.id, new Date("2026-12-10T11:00:00"));
    ws = recordCall(ws, lead.id, new Date("2026-12-09T11:00:00"));
    expect(ws.calls[lead.id]?.callLog).toHaveLength(3);
    expect(callsOnDay(ws.calls, now)).toBe(2);
  });
  it("behält gezählte Anrufe nach Neustart und Abgleich", () => {
    const storage = memoryStorage();
    const calledAt = new Date("2026-12-10T10:00:00.000Z");
    saveWorkspace(storage, recordCall(base, lead.id, calledAt));
    const merged = mergeRemote({ ...loadWorkspace(storage), dirty: [] }, [lead], { [lead.id]: { status: "new", note: "" } });
    expect(merged.calls[lead.id]?.callLog).toEqual(["2026-12-10T10:00:00.000Z"]);
  });
});
