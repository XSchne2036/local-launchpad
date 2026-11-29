import { describe, expect, it } from "vitest";
import { reserveSearch, searchWaitSeconds, SEARCH_COOLDOWN_KEY } from "../lib/search-cooldown";

function storage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
}

describe("Such-Cooldown", () => {
  it("sperrt die erste Suche während der Anfangswartezeit", () => {
    const saved = storage();
    expect(reserveSearch(saved, 16_000, 0, 1_000).allowed).toBe(false);
    expect(reserveSearch(saved, 16_000, 0, 15_999).allowed).toBe(false);
    expect(reserveSearch(saved, 16_000, 0, 16_000).allowed).toBe(true);
  });

  it("legt eine Suchpause nach jedem zugelassenen Versuch ein", () => {
    const saved = storage();
    expect(reserveSearch(saved, 16_000, 0, 16_000)).toEqual({ allowed: true, deadline: 31_000 });
    expect(reserveSearch(saved, 16_000, 0, 30_999).allowed).toBe(false);
    expect(reserveSearch(saved, 16_000, 0, 31_000).allowed).toBe(true);
  });

  it("übernimmt die laufende Suchpause in andere Tabs", () => {
    const shared = storage();
    reserveSearch(shared, 0, 0, 40_000);
    expect(reserveSearch(shared, 0, 0, 40_001).allowed).toBe(false);
    expect(shared.getItem(SEARCH_COOLDOWN_KEY)).toBe("55000");
  });

  it("setzt beim erneuten Öffnen eine neue Anfangswartezeit voraus", () => {
    expect(reserveSearch(storage(), 115_000, 0, 100_000).allowed).toBe(false);
    expect(searchWaitSeconds(115_000, 120_000, 100_000)).toBe(20);
  });

  it("behält bei nicht verfügbarem Speicher die Suchpause im Tab", () => {
    const unavailable = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    const first = reserveSearch(unavailable, 0, 0, 1_000);
    expect(first.allowed).toBe(true);
    expect(reserveSearch(unavailable, 0, first.deadline, 1_001).allowed).toBe(false);
  });
});