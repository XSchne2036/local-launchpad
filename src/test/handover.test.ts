import { describe, expect, it } from "vitest";
import { ensureOwnKey, fingerprint, isHandover, openHandover, ownKey, pairedKey, pairingLink, parsePairing, savePairing, sealHandover } from "@/lib/handover";
import { addSampleLeads, removeLeads, type Workspace } from "@/lib/local-workspace";
import type { Lead } from "@/lib/builders";

function memory() {
  const map = new Map<string, string>();
  return { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) };
}
const workspace = { version: 1, leads: [{ id: "1", name: "Kafue Motors" }], calls: { "1": { status: "interested", note: "will Angebot" } }, dirty: [], searches: [] };

describe("Verschlüsselte Übergabe Agent → Firma", () => {
  it("kann nur das gekoppelte Firmengerät öffnen", async () => {
    const boss = memory(), agent = memory(), stranger = memory();
    const link = pairingLink("https://locallift.mrermin.de", await ensureOwnKey(boss));
    expect(link.split("#")[0]).toBe("https://locallift.mrermin.de/admin");
    const key = await parsePairing(link);
    expect(key).toBe(ownKey(boss));
    savePairing(agent, key);
    const file = await sealHandover(workspace, pairedKey(agent) ?? "");
    expect(isHandover(file)).toBe(true);
    expect(JSON.stringify(file)).not.toContain("Kafue");
    expect(await openHandover(boss, JSON.parse(JSON.stringify(file)))).toEqual(workspace);
    await ensureOwnKey(stranger);
    await expect(openHandover(stranger, file)).rejects.toThrow("anderes Gerät");
    await expect(openHandover(agent, file)).rejects.toThrow("anderes Gerät");
  });
  it("weist veränderte Übergaben ab", async () => {
    const boss = memory();
    const file = await sealHandover(workspace, await ensureOwnKey(boss));
    const flipped = file.data.startsWith("A") ? "B" : "A";
    await expect(openHandover(boss, { ...file, data: flipped + file.data.slice(1) })).rejects.toThrow("beschädigt");
  });
  it("behält den Empfangsschlüssel und zeigt auf beiden Geräten denselben Prüfcode", async () => {
    const boss = memory();
    const first = await ensureOwnKey(boss);
    expect(await ensureOwnKey(boss)).toBe(first);
    savePairing(boss, null);
    expect(ownKey(boss)).toBe(first);
    const code = await fingerprint(first);
    expect(code).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(await fingerprint((await parsePairing(pairingLink("https://x.example", first))) ?? "")).toBe(code);
  });
  it("lehnt ungültige Kopplungs-Codes ab", async () => {
    expect(await parsePairing("https://locallift.mrermin.de/admin")).toBeNull();
    expect(await parsePairing("A".repeat(87))).toBeNull();
    expect(isHandover(workspace)).toBe(false);
  });
});

describe("Beispiel-Leads", () => {
  const sample: Lead[] = [{ id: "d1", name: "Salon", category: "Friseur", city: "Berlin", address: "", phone: null, region: "DE" }];
  const own: Lead = { id: "g1", name: "Echt GmbH", category: "Bau", city: "Ulm", address: "", phone: null, region: "DE" };
  const start: Workspace = { version: 1, leads: [...sample, own], calls: { d1: { status: "interested", note: "Test" }, g1: { status: "won", note: "" } }, dirty: ["d1", "g1"], searches: [] };
  it("entfernt nur die Beispiele samt Testnotizen und lässt eigene Leads unberührt", () => {
    const next = removeLeads(start, ["d1"]);
    expect(next.leads).toEqual([own]);
    expect(next.calls).toEqual({ g1: { status: "won", note: "" } });
    expect(next.dirty).toEqual(["g1"]);
  });
  it("lädt entfernte Beispiele wieder, ohne vorhandene Leads zu verdoppeln", () => {
    const again = addSampleLeads(removeLeads(start, ["d1"]), sample);
    expect(again.leads.map((l) => l.id)).toEqual(["g1", "d1"]);
    expect(again.deletedLeads).toEqual([]);
    expect(addSampleLeads(again, sample).leads).toHaveLength(2);
  });
});
