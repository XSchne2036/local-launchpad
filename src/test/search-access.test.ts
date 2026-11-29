import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ hostname: "https://example.test/admin", cookie: undefined as string | undefined, options: undefined as Record<string, unknown> | undefined }));
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request(state.hostname),
  getCookie: () => state.cookie,
  setCookie: (_name: string, value: string, options: Record<string, unknown>) => { state.cookie = value; state.options = options; },
}));
let access: typeof import("../lib/access.server");

describe("Passwortfreier Suchzugang", () => {
  const secret = "test-only-connector-signing-secret";
  beforeEach(async () => {
    vi.resetModules();
    access = await import("../lib/access.server");
    state.cookie = undefined; state.options = undefined; state.hostname = "https://example.test/admin";
  });
  it("erteilt automatisch eine gültige Sitzung ohne Passwort-Eingabe", async () => {
    expect(await access.startSearchSession(secret, false)).toBe(true);
    expect(await access.hasSearchAccess(secret, false)).toBe(true);
    expect(state.options).toMatchObject({ httpOnly: true, secure: true, sameSite: "strict", maxAge: 28800 });
    const cookie = state.cookie;
    expect(await access.startSearchSession(secret, false)).toBe(true);
    expect(state.cookie).toBe(cookie);
  });
  it("erlaubt ohne signierte Sitzung keine Online-Abfragen", async () => {
    expect(await access.hasSearchAccess(secret, false)).toBe(false);
    expect(await access.startSearchSession(undefined, false)).toBe(false);
    expect(await access.hasSearchAccess(undefined, false)).toBe(false);
  });
  it("weist manipulierte und abgelaufene Sitzungscookies zurück", async () => {
    await access.startSearchSession(secret, false);
    expect(await access.hasSearchAccess("other-secret", false)).toBe(false);
    const cookie = state.cookie;
    state.cookie = "9999999999999.id.falsche-signatur";
    expect(await access.hasSearchAccess(secret, false)).toBe(false);
    state.cookie = cookie;
    const now = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(now + 28800001);
    try { expect(await access.hasSearchAccess(secret, false)).toBe(false); }
    finally { clock.mockRestore(); }
  });
  it("erzwingt 15 Sekunden gemeinsame Startpause unabhängig von der Sitzung", () => {
    expect(access.reserveServerSearch(100000)).toEqual({ allowed: true, retryAt: 115000 });
    access.finishServerSearch();
    expect(access.reserveServerSearch(114999)).toEqual({ allowed: false, retryAt: 115000 });
    expect(access.reserveServerSearch(115000)).toEqual({ allowed: true, retryAt: 130000 });
  });
  it("lässt auch nach 15 Sekunden keine parallele Suche derselben Instanz zu", () => {
    expect(access.reserveServerSearch(100000).allowed).toBe(true);
    expect(access.reserveServerSearch(120000).allowed).toBe(false);
    access.finishServerSearch();
    expect(access.reserveServerSearch(120000).allowed).toBe(true);
  });
  it("erlaubt lokalen Zugriff ohne Sitzung nur im expliziten Loopback-Modus", async () => {
    expect(access.isLocalRuntime(true)).toBe(false);
    state.hostname = "http://localhost:5000/admin";
    expect(access.isLocalRuntime(false)).toBe(false);
    expect(access.isLocalRuntime(true)).toBe(true);
    expect(await access.hasSearchAccess(undefined, true)).toBe(true);
    expect(await access.startSearchSession(undefined, true)).toBe(true);
    expect(state.cookie).toBeUndefined();
  });
});