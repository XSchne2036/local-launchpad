import { describe, expect, it } from "vitest";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { syncLocalWorkspace } from "../lib/workspace.server";
import { importWorkspaceFile, updateCall, deleteLead, editLead, type Workspace } from "../lib/local-workspace";

const lead = { id: "a", name: "Firma", category: "Handwerk", city: "Berlin", address: "Berlin", phone: "0301234567", region: "DE" };
const empty: Workspace = { version: 1, leads: [], calls: {}, dirty: [], searches: [] };
const base: Workspace = { ...empty, leads: [lead] };

describe("Einheitliche lokale Dateisicherung", () => {
  it("erhält unbekannte, fehlende und vorhandene Websites beim Dateiabgleich", async () => {
    const directory = await mkdtemp(join(tmpdir(), "locallift-"));
    try {
      const ws: Workspace = { ...base, leads: [lead, { ...lead, id: "none", website: null }, { ...lead, id: "site", website: "https://example.test" }], searches: [{ query: "Friseur", region: "DE", pages: 1, noWeb: true, onlyPhone: true }] };
      await syncLocalWorkspace(ws, directory);
      const restored = await syncLocalWorkspace(empty, directory);
      expect(restored.leads).toEqual(ws.leads);
      expect(restored.searches).toEqual(ws.searches);
    } finally { await rm(directory, { recursive: true, force: true }); }
  });
  it("speichert Kundenantwort und Rückruftermin ohne Python und erhält sie nach Neustart", async () => {
    const directory = await mkdtemp(join(tmpdir(), "locallift-"));
    try {
      const updated = updateCall(base, "a", { customerResponse: "Angebot schicken", callbackAt: "2026-12-01T14:30", note: "Nicht verlieren", status: "callback" });
      const acknowledged = await syncLocalWorkspace(updated, directory);
      expect(acknowledged.dirty).toEqual([]);
      const restored = await syncLocalWorkspace(empty, directory);
      expect(restored.calls['a']).toEqual({ status: "callback", note: "Nicht verlieren", customerResponse: "Angebot schicken", callbackAt: "2026-12-01T14:30" });
      expect(JSON.parse(await readFile(join(directory, "workspace.json"), "utf8")).leads).toHaveLength(1);
    } finally { await rm(directory, { recursive: true, force: true }); }
  });
  it("erhält gespeicherte Änderungen und Löschungen beim Wiederherstellen", async () => {
    const directory = await mkdtemp(join(tmpdir(), "locallift-"));
    try {
      await syncLocalWorkspace(editLead(base, { ...lead, name: "Geändert" }), directory);
      expect((await syncLocalWorkspace(base, directory)).leads[0]?.name).toBe("Geändert");
      await syncLocalWorkspace(deleteLead(base, "a"), directory);
      expect((await syncLocalWorkspace(base, directory)).leads).toEqual([]);
    } finally { await rm(directory, { recursive: true, force: true }); }
  });
  it("liest frühere Python-Leads nur beim expliziten Abgleich ein", async () => {
    const root = await mkdtemp(join(tmpdir(), "locallift-"));
    try {
      await mkdir(join(root, "backend/data"), { recursive: true });
      await writeFile(join(root, "backend/data/leads.json"), JSON.stringify([{ id: "old", name: "Altbestand", phone: "0301234567", region_code: "DE", call_status: "callback", call_note: "Alte Notiz" }]));
      const result = await syncLocalWorkspace(empty, join(root, "data.local"));
      expect(result.leads[0]?.name).toBe("Altbestand");
      expect(result.calls['old']?.note).toBe("Alte Notiz");
    } finally { await rm(root, { recursive: true, force: true }); }
  });
  it("überschreibt eine beschädigte lokale Datei nicht", async () => {
    const directory = await mkdtemp(join(tmpdir(), "locallift-"));
    try {
      const broken = JSON.stringify({ version: 1, leads: [{ id: "broken" }], calls: {}, searches: [] });
      await writeFile(join(directory, "workspace.json"), broken);
      await expect(syncLocalWorkspace(base, directory)).rejects.toThrow();
      expect(await readFile(join(directory, "workspace.json"), "utf8")).toBe(broken);
    } finally { await rm(directory, { recursive: true, force: true }); }
  });
  it("importiert portable Sicherungen ohne lokale Änderungen zu überschreiben", () => {
    const local = updateCall(editLead(base, { ...lead, name: "Lokal geändert" }), "a", { note: "Lokale Notiz", customerResponse: "Rückruf" });
    const restored = importWorkspaceFile(local, updateCall(base, "a", { note: "Alt" }));
    expect(restored.leads[0]?.name).toBe("Lokal geändert");
    expect(restored.calls['a']?.note).toBe("Lokale Notiz");
    expect(restored.calls['a']?.customerResponse).toBe("Rückruf");
  });
});