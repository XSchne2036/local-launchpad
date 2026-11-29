import { describe, expect, it } from "vitest";
import { createGoogleRequestQuota } from "../lib/search-quota.server";

describe("Google-Abfragen pro Stunde je laufender Instanz", () => {
  it("erlaubt genau zehn Abfragen und blockiert die elfte vor Google", () => {
    const reserve = createGoogleRequestQuota();
    for (let i = 0; i < 10; i++) expect(reserve(100_000 + i)).toMatchObject({ allowed: true, used: i + 1, limit: 10 });
    expect(reserve(100_010)).toEqual({ allowed: false, retryAt: 3_700_000, used: 10, limit: 10 });
  });

  it("zählt jede Folgeseite als eigene Abfrage aus demselben Kontingent", () => {
    const reserve = createGoogleRequestQuota();
    for (let search = 0; search < 2; search++) {
      for (let page = 0; page < 5; page++) expect(reserve(100_000).allowed).toBe(true);
    }
    expect(reserve(100_001).allowed).toBe(false);
  });

  it("gibt einen Platz erst nach genau 60 Minuten frei, nicht zum Stundenwechsel", () => {
    const reserve = createGoogleRequestQuota();
    for (let i = 0; i < 10; i++) reserve(3_599_000 + i * 1000);
    expect(reserve(3_610_000).allowed).toBe(false);
    expect(reserve(7_198_999).allowed).toBe(false);
    expect(reserve(7_199_000)).toMatchObject({ allowed: true, used: 10 });
    expect(reserve(7_199_001)).toMatchObject({ allowed: false, retryAt: 7_200_000 });
  });

  it("behält versuchte Abfragen auch bei späteren Fehlern im Kontingent", () => {
    const reserve = createGoogleRequestQuota();
    for (let i = 0; i < 10; i++) {
      reserve(100_000);
      try { throw new Error("Fehler nach reserviertem Google-Aufruf"); } catch { /* No refund. */ }
    }
    expect(reserve(100_001).allowed).toBe(false);
  });

  it("setzt das Kontingent für eine neu gestartete Instanz zurück", () => {
    const running = createGoogleRequestQuota();
    for (let i = 0; i < 10; i++) running(100_000);
    expect(running(100_001).allowed).toBe(false);
    expect(createGoogleRequestQuota()(100_001)).toMatchObject({ allowed: true, used: 1 });
  });
});