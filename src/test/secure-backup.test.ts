import { describe, expect, it } from "vitest";
import { decryptBackup, encryptBackup, isEncryptedBackup } from "@/lib/secure-backup";

const workspace = { version: 1, leads: [{ id: "1", name: "Kafue Motors" }], calls: {}, dirty: [], searches: [] };

describe("Verschlüsselte Sicherung", () => {
  it("lässt sich nur mit dem richtigen Passwort öffnen", async () => {
    const file = await encryptBackup(workspace, "wüste-2026");
    expect(isEncryptedBackup(file)).toBe(true);
    expect(JSON.stringify(file)).not.toContain("Kafue");
    expect(await decryptBackup(file, "wüste-2026")).toEqual(workspace);
    await expect(decryptBackup(file, "falsches-passwort")).rejects.toThrow("Falsches Passwort");
  });
  it("weist veränderte Dateien ab", async () => {
    const file = await encryptBackup(workspace, "wüste-2026");
    const flipped = file.data.startsWith("A") ? "B" : "A";
    await expect(decryptBackup({ ...file, data: flipped + file.data.slice(1) }, "wüste-2026")).rejects.toThrow();
  });
  it("verlangt mindestens 8 Zeichen", async () => {
    await expect(encryptBackup(workspace, "kurz")).rejects.toThrow("mindestens 8 Zeichen");
  });
  it("erkennt normale Sicherungen nicht als verschlüsselt", () => {
    expect(isEncryptedBackup(workspace)).toBe(false);
  });
});
