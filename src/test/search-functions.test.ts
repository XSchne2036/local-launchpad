import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import type { searchInput } from "../lib/places";

type SearchInput = z.infer<typeof searchInput>;

const state = vi.hoisted(() => ({ search: vi.fn(), cookieRead: vi.fn(), cookieWrite: vi.fn() }));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: (validate: (input: unknown) => SearchInput) => ({
      handler: (handle: (input: { data: SearchInput }) => unknown) =>
        (input: { data: unknown }) => handle({ data: validate(input.data) }),
    }),
  }),
}));
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request("https://example.test/admin"),
  getCookie: state.cookieRead,
  setCookie: state.cookieWrite,
}));
vi.mock("../lib/places.server", () => ({ searchPlaces: state.search }));

describe("Suche ohne Suchsitzung", () => {
  const data = { query: "Friseur in Berlin", region: "DE", pages: 1, noWeb: true };
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.stubEnv("LOCALLIFT_LOCAL", "0");
    vi.stubEnv("LOVABLE_API_KEY", "test-only-server-key");
    state.search.mockResolvedValue({ total: 1, leads: [{ id: "real-provider-row" }], requests: 1 });
  });
  afterEach(() => vi.unstubAllEnvs());

  it("führt die Suche ohne Cookie-Vorbereitung aus und gibt die Anbieter-Ergebnisse zurück", async () => {
    const { runPlacesSearch } = await import("../lib/search.functions");
    const result = await runPlacesSearch({ data });
    expect(result).toMatchObject({ ok: true, total: 1, leads: [{ id: "real-provider-row" }] });
    expect(state.search).toHaveBeenCalledTimes(1);
    expect(state.cookieRead).not.toHaveBeenCalled();
    expect(state.cookieWrite).not.toHaveBeenCalled();
  });

  it("behält die serverseitige Suchpause auch ohne Cookies bei", async () => {
    const { runPlacesSearch } = await import("../lib/search.functions");
    await runPlacesSearch({ data });
    expect(await runPlacesSearch({ data })).toMatchObject({ ok: false, code: "cooldown" });
    expect(state.search).toHaveBeenCalledTimes(1);
  });
});