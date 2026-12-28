import { describe, expect, it } from "vitest";
import { CONNECT_ERRORS, authorizeUrl, loadMrErminAccount, pkceChallenge, readCallback, referralCodeFrom, saveMrErminAccount, validRedirectUri } from "@/lib/mrermin-connect";
import { exchange } from "@/lib/mrermin-connect.server";

const memory = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };
const pending = { state: "s1", verifier: "v".repeat(43), createdAt: 1_000 };

describe("Mit MrErmin verbinden", () => {
  it("derives the PKCE challenge from the verifier (SHA-256, base64url without padding)", async () => {
    expect(await pkceChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p2r_wW1gFWFOEjXk")).toBe("x9fy5BjnTtsjI8mGwtdvyn4PeqKwAtpw5F0rM6nH1FQ");
  });
  it("sends the browser to MrErmin with PKCE and the return address", () => {
    const u = new URL(authorizeUrl({ endpoint: "https://auth.example/oauth/authorize", clientId: "c1", redirectUri: "https://locallift.mrermin.de/mrermin", state: "s1", challenge: "ch" }));
    expect(Object.fromEntries(u.searchParams)).toEqual({ response_type: "code", client_id: "c1", redirect_uri: "https://locallift.mrermin.de/mrermin", scope: "openid email profile", state: "s1", code_challenge: "ch", code_challenge_method: "S256" });
  });
  it("accepts a returned code only with the matching, fresh state", () => {
    expect(readCallback("?code=abc&state=s1", pending, 2_000)).toEqual({ kind: "ok", code: "abc", verifier: pending.verifier });
    expect(readCallback("?code=abc&state=other", pending, 2_000)).toEqual({ kind: "error", message: CONNECT_ERRORS.mismatch });
    expect(readCallback("?code=abc&state=s1", null, 2_000)).toEqual({ kind: "error", message: CONNECT_ERRORS.mismatch });
    expect(readCallback("?code=abc&state=s1", pending, 1_000 + 16 * 60 * 1000)).toEqual({ kind: "error", message: CONNECT_ERRORS.mismatch });
    expect(readCallback("?error=access_denied&state=s1", pending, 2_000)).toEqual({ kind: "error", message: CONNECT_ERRORS.denied });
    expect(readCallback("", pending, 2_000)).toEqual({ kind: "none" });
  });
  it("allows only the own return page as redirect address", () => {
    expect(validRedirectUri("https://locallift.mrermin.de/mrermin")).toBe(true);
    expect(validRedirectUri("http://localhost:8080/mrermin")).toBe(true);
    expect(validRedirectUri("http://evil.example/mrermin")).toBe(false);
    expect(validRedirectUri("https://locallift.mrermin.de/admin")).toBe(false);
    expect(validRedirectUri("https://locallift.mrermin.de/mrermin?x=1")).toBe(false);
  });
  it("stores only a valid referral code and forgets it on disconnect", () => {
    const storage = memory();
    saveMrErminAccount(storage, { code: "a1b2c3d4e5", source: "login", email: "agent@example.com" });
    expect(loadMrErminAccount(storage)).toEqual({ code: "a1b2c3d4e5", source: "login", email: "agent@example.com" });
    saveMrErminAccount(storage, null);
    expect(loadMrErminAccount(storage)).toBeNull();
    storage.setItem("ll-mrermin-v1", JSON.stringify({ code: "kein code!" }));
    expect(loadMrErminAccount(storage)).toBeNull();
    expect(referralCodeFrom({ referral_code: "A1B2C3D4E5" })).toBe("a1b2c3d4e5");
    expect(referralCodeFrom({ balance: 3 })).toBe("");
  });
});

describe("code exchange on the server", () => {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  const input = { code: "abc", verifier: "v".repeat(43), redirectUri: "https://locallift.mrermin.de/mrermin" };
  const server = (token: Response, account: Response) => {
    const calls: { url: string; init: RequestInit | undefined }[] = [];
    const fetcher = async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      if (url.endsWith("/.well-known/oauth-protected-resource")) return json({ authorization_servers: ["https://auth.example/auth/v1"] });
      if (url.endsWith("/.well-known/oauth-authorization-server")) return json({ authorization_endpoint: "https://auth.example/authorize", token_endpoint: "https://auth.example/token", userinfo_endpoint: "https://auth.example/userinfo" });
      if (url === "https://auth.example/token") return token;
      if (url === "https://auth.example/userinfo") return json({ sub: "u1", email: "agent@example.com" });
      return account;
    };
    return { calls, fetcher };
  };
  it("returns the referral code and email of the signed-in account, never the token", async () => {
    const { calls, fetcher } = server(json({ access_token: "tok", refresh_token: "ref" }), json({ id: "u1", referral_code: "a1b2c3d4e5" }));
    const result = await exchange(input, "client-1", fetcher, "https://mrermin.de");
    expect(result).toEqual({ ok: true, code: "a1b2c3d4e5", email: "agent@example.com" });
    const tokenCall = calls.find((c) => c.url === "https://auth.example/token");
    expect(Object.fromEntries(new URLSearchParams(String(tokenCall?.init?.body)))).toEqual({ grant_type: "authorization_code", code: "abc", redirect_uri: input.redirectUri, client_id: "client-1", code_verifier: input.verifier });
    const accountCall = calls.find((c) => c.url === "https://mrermin.de/api/public/v1/account");
    expect(accountCall?.init?.headers).toEqual({ Authorization: "Bearer tok" });
  });
  it("reports a refused code and a missing referral code without saving anything", async () => {
    expect(await exchange(input, "client-1", server(json({ error: "invalid_grant" }, 400), json({})).fetcher, "https://mrermin.de")).toEqual({ ok: false, error: CONNECT_ERRORS.rejected });
    expect(await exchange(input, "client-1", server(json({ access_token: "tok" }), json({ id: "u1" })).fetcher, "https://mrermin.de")).toEqual({ ok: false, error: CONNECT_ERRORS.nocode });
  });
});
