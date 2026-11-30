import { describe, expect, it } from "vitest";
import { createSafeLocalStorage } from "../lib/safe-local-storage";
import { loadWorkspace, saveWorkspace, updateCall } from "../lib/local-workspace";
import { readSearchDeadline, reserveSearch } from "../lib/search-cooldown";

describe("gesperrter Browserspeicher", () => {
  it("fängt bereits den gesperrten Speicher-Getter ab und erhält Gesprächsdaten im Arbeitsspeicher", () => {
    const storage = createSafeLocalStorage(() => { throw new DOMException("Access denied", "SecurityError"); });
    const workspace = updateCall(loadWorkspace(storage), "lead-1", { customerResponse: "Bitte morgen anrufen", callbackAt: "2026-12-01T10:00" });
    expect(saveWorkspace(storage, workspace)).toBe(true);
    expect(storage.isPersistent()).toBe(false);
    expect(loadWorkspace(storage).calls["lead-1"]).toEqual({ status: "new", note: "", customerResponse: "Bitte morgen anrufen", callbackAt: "2026-12-01T10:00" });
  });

  it("behält gelesene Werte und neue Änderungen bei späterer Speicherblockade", () => {
    let blocked = false;
    const storage = createSafeLocalStorage(() => ({
      getItem: () => { if (blocked) throw new Error("blocked"); return "saved"; },
      setItem: () => { throw new Error("quota exceeded"); },
    }));
    expect(storage.getItem("workspace")).toBe("saved");
    blocked = true;
    expect(storage.getItem("workspace")).toBe("saved");
    storage.setItem("workspace", "edited");
    expect(storage.getItem("workspace")).toBe("edited");
    expect(storage.isPersistent()).toBe(false);
  });

  it("fängt Schreibfehler ab und kennzeichnet temporäre Änderungen", () => {
    const storage = createSafeLocalStorage(() => ({ getItem: () => null, setItem: () => { throw new Error("quota exceeded"); } }));
    storage.setItem("workspace", "edited");
    expect(storage.getItem("workspace")).toBe("edited");
    expect(storage.isPersistent()).toBe(false);
  });

  it("erhält die 15-Sekunden-Suchpause ohne verfügbaren Browserspeicher", () => {
    const storage = createSafeLocalStorage(() => { throw new Error("blocked"); });
    expect(reserveSearch(storage, 16_000, 0, 1_000).allowed).toBe(false);
    expect(reserveSearch(storage, 16_000, 0, 16_000)).toEqual({ allowed: true, deadline: 31_000 });
    expect(readSearchDeadline(storage)).toBe(31_000);
    expect(reserveSearch(storage, 0, 0, 30_999).allowed).toBe(false);
  });
});