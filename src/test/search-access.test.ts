import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ hostname: "https://example.test/admin", cookie: undefined as string | undefined, options: undefined as Record<string, unknown> | undefined }));
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request(state.hostname),
  getCookie: () => state.cookie,
  setCookie: (_name: string, value: string, options: Record<string, unknown>) => { state.cookie = value; state.options = options; },
}));
import { hasSearchAccess, isLocalRuntime, unlockSearch } from "../lib/access.server";

describe("Geschützter Suchzugang", () => {
  const password = "test-only-search-password";
  beforeEach(() => { state.cookie = undefined; state.options = undefined; state.hostname = "https://example.test/admin"; });
  it("erlaubt ohne konfigurierten Zugang keine kostenpflichtige Online-Suche", async () => {
    expect(await hasSearchAccess(undefined, false)).toBe(false);
    expect(await hasSearchAccess(password, false)).toBe(false);
    expect(await unlockSearch("falsch", password)).toBe(false);
  });
  it("erteilt nach korrektem Passwort eine signierte HttpOnly-Sitzung", async () => {
    expect(await unlockSearch(password, password)).toBe(true);
    expect(await hasSearchAccess(password, false)).toBe(true);
    expect(state.options).toMatchObject({ httpOnly: true, secure: true, sameSite: "strict", maxAge: 28800 });
    state.cookie = "9999999999999.falsche-signatur";
    expect(await hasSearchAccess(password, false)).toBe(false);
  });
  it("erlaubt lokale Dateizugriffe nur im expliziten Loopback-Modus", async () => {
    expect(isLocalRuntime(true)).toBe(false);
    state.hostname = "http://localhost:5000/admin";
    expect(isLocalRuntime(false)).toBe(false);
    expect(isLocalRuntime(true)).toBe(true);
    expect(await hasSearchAccess(undefined, true)).toBe(true);
  });
});