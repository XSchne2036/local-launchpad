import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ hostname: "https://example.test/admin", cookie: undefined as string | undefined, options: undefined as Record<string, unknown> | undefined }));
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request(state.hostname),
  getCookie: () => state.cookie,
  setCookie: (_name: string, value: string, options: Record<string, unknown>) => { state.cookie = value; state.options = options; },
}));
let access: typeof import("../lib/access.server");

describe("Passwortfreier Suchzugang", () => {
  beforeEach(async () => {
    vi.resetModules();
    access = await import("../lib/access.server");
    state.cookie = undefined; state.options = undefined; state.hostname = "https://example.test/admin";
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
    expect(state.cookie).toBeUndefined();
  });
});