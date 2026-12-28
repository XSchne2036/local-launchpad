// Serverseite von „Mit MrErmin verbinden“: Adressen des Anmeldedienstes lesen, Code tauschen,
// Empfehlungscode holen. Das Zugriffstoken wird nur für diesen Abruf verwendet und nie gespeichert.
import { MRERMIN_URL } from "./builders";
import { CONNECT_ERRORS, referralCodeFrom } from "./mrermin-connect";

// Öffentliche Kennung der bei MrErmin registrierten Anwendung „LocalLift“ (kein Geheimnis).
export const DEFAULT_CLIENT_ID = "85f334ed-ef27-4399-b0c4-689e98dc6601";
type Fetcher = (input: string, init?: RequestInit) => Promise<Response>;
export type Endpoints = { authorization: string; token: string; userinfo: string };
export type ConnectResult = { ok: true; code: string; email: string } | { ok: false; error: string };

const record = (value: unknown): Record<string, unknown> => (value !== null && typeof value === "object" ? (value as Record<string, unknown>) : {});
const https = (value: unknown): string => {
  try { const url = new URL(typeof value === "string" ? value : ""); return url.protocol === "https:" ? url.toString() : ""; } catch { return ""; }
};
const timeout = () => ({ signal: AbortSignal.timeout(10_000) });

export async function discover(fetcher: Fetcher = fetch, base: string = MRERMIN_URL): Promise<Endpoints | null> {
  try {
    const resource = await fetcher(`${base}/.well-known/oauth-protected-resource`, timeout());
    if (!resource.ok) return null;
    const servers = record(await resource.json())["authorization_servers"];
    const issuer = https(Array.isArray(servers) ? servers[0] : "").replace(/\/$/, "");
    if (!issuer) return null;
    const meta = await fetcher(`${issuer}/.well-known/oauth-authorization-server`, timeout());
    if (!meta.ok) return null;
    const m = record(await meta.json());
    const found = { authorization: https(m["authorization_endpoint"]), token: https(m["token_endpoint"]), userinfo: https(m["userinfo_endpoint"]) };
    return found.authorization && found.token ? found : null;
  } catch (error) {
    console.error("MrErmin discovery failed", error);
    return null;
  }
}

export async function exchange(input: { code: string; verifier: string; redirectUri: string }, clientId: string, fetcher: Fetcher = fetch, base: string = MRERMIN_URL): Promise<ConnectResult> {
  const endpoints = await discover(fetcher, base);
  if (!endpoints) return { ok: false, error: CONNECT_ERRORS.unreachable };
  try {
    const tokenResponse = await fetcher(endpoints.token, {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, ...timeout(),
      body: new URLSearchParams({ grant_type: "authorization_code", code: input.code, redirect_uri: input.redirectUri, client_id: clientId, code_verifier: input.verifier }).toString(),
    });
    if (!tokenResponse.ok) {
      console.error(`MrErmin token exchange failed [${tokenResponse.status}]: ${await tokenResponse.text()}`);
      return { ok: false, error: CONNECT_ERRORS.rejected };
    }
    const token = record(await tokenResponse.json())["access_token"];
    if (typeof token !== "string" || !token) return { ok: false, error: CONNECT_ERRORS.rejected };
    const headers = { Authorization: `Bearer ${token}` };
    const accountResponse = await fetcher(`${base}/api/public/v1/account`, { headers, ...timeout() });
    if (!accountResponse.ok) {
      console.error(`MrErmin account read failed [${accountResponse.status}]: ${await accountResponse.text()}`);
      return { ok: false, error: accountResponse.status === 401 ? CONNECT_ERRORS.rejected : CONNECT_ERRORS.nocode };
    }
    const code = referralCodeFrom(await accountResponse.json());
    if (!code) return { ok: false, error: CONNECT_ERRORS.nocode };
    let email = "";
    if (endpoints.userinfo) {
      // Die E-Mail-Adresse dient nur der Anzeige; ohne sie bleibt die Verbindung gültig.
      try {
        const user = await fetcher(endpoints.userinfo, { headers, ...timeout() });
        const value = user.ok ? record(await user.json())["email"] : "";
        if (typeof value === "string") email = value.slice(0, 200);
      } catch { email = ""; }
    }
    return { ok: true, code, email };
  } catch (error) {
    console.error("MrErmin connect failed", error);
    return { ok: false, error: CONNECT_ERRORS.unreachable };
  }
}
