// „Mit MrErmin verbinden“: freiwillige Anmeldung (OAuth 2.1 mit PKCE), um den persönlichen
// Empfehlungscode einmal zu lesen. Gespeichert werden nur Code und E-Mail-Adresse auf dem Gerät.
import { mrerminRef } from "./builders";

export const MRERMIN_ACCOUNT_KEY = "ll-mrermin-v1";
export const MRERMIN_PENDING_KEY = "ll-mrermin-pending-v1";
export const MRERMIN_CALLBACK_PATH = "/mrermin";
export const MRERMIN_EVENT = "ll-mrermin-change";
export const MRERMIN_SCOPE = "openid email profile";
const PENDING_MAX_AGE_MS = 15 * 60 * 1000;

type Store = Pick<Storage, "getItem" | "setItem">;
export type MrErminAccount = { code: string; source: "login" | "manual"; email?: string };
export type MrErminPending = { state: string; verifier: string; createdAt: number };

const record = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
function readJson(storage: Store, key: string): Record<string, unknown> | null {
  try { return record(JSON.parse(storage.getItem(key) ?? "null")); } catch { return null; }
}

export function loadMrErminAccount(storage: Store): MrErminAccount | null {
  const saved = readJson(storage, MRERMIN_ACCOUNT_KEY);
  const code = mrerminRef(saved?.["code"]);
  if (!code) return null;
  const email = saved?.["email"];
  return { code, source: saved?.["source"] === "login" ? "login" : "manual", ...(typeof email === "string" && email ? { email } : {}) };
}
export function saveMrErminAccount(storage: Store, account: MrErminAccount | null): void {
  storage.setItem(MRERMIN_ACCOUNT_KEY, account ? JSON.stringify(account) : "");
}

export function loadMrErminPending(storage: Store): MrErminPending | null {
  const saved = readJson(storage, MRERMIN_PENDING_KEY);
  const state = saved?.["state"], verifier = saved?.["verifier"], createdAt = saved?.["createdAt"];
  return typeof state === "string" && state && typeof verifier === "string" && verifier && typeof createdAt === "number" ? { state, verifier, createdAt } : null;
}
export function saveMrErminPending(storage: Store, pending: MrErminPending | null): void {
  storage.setItem(MRERMIN_PENDING_KEY, pending ? JSON.stringify(pending) : "");
}

const base64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const randomToken = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
export async function pkceChallenge(verifier: string): Promise<string> {
  return base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
}

export const redirectUriFor = (origin: string) => `${origin}${MRERMIN_CALLBACK_PATH}`;
/** Nur die eigene Rückkehrseite: https, oder http auf dem eigenen Laptop. */
export function validRedirectUri(value: string): boolean {
  try {
    const url = new URL(value);
    const local = url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
    return (url.protocol === "https:" || local) && url.pathname === MRERMIN_CALLBACK_PATH && !url.search && !url.hash && value === redirectUriFor(url.origin);
  } catch { return false; }
}

export function authorizeUrl(p: { endpoint: string; clientId: string; redirectUri: string; state: string; challenge: string }): string {
  const url = new URL(p.endpoint);
  url.search = new URLSearchParams({
    response_type: "code", client_id: p.clientId, redirect_uri: p.redirectUri, scope: MRERMIN_SCOPE,
    state: p.state, code_challenge: p.challenge, code_challenge_method: "S256",
  }).toString();
  return url.toString();
}

export const CONNECT_ERRORS = {
  denied: "Die Verbindung wurde abgebrochen. Es wurde nichts gespeichert.",
  mismatch: "Diese Anmeldung passt nicht zu diesem Gerät oder ist abgelaufen. Bitte im Cockpit erneut verbinden.",
  unreachable: "MrErmin ist nicht erreichbar. Bitte mit Internetverbindung erneut versuchen.",
  rejected: "MrErmin hat die Anmeldung nicht bestätigt. Bitte im Cockpit erneut verbinden.",
  nocode: "MrErmin hat keinen Empfehlungscode geliefert. Bitte später erneut versuchen.",
} as const;

export type CallbackResult = { kind: "none" } | { kind: "error"; message: string } | { kind: "ok"; code: string; verifier: string };
/** Rückkehr von MrErmin: zuerst „state“ prüfen, erst dann den Code verwenden. */
export function readCallback(search: string, pending: MrErminPending | null, now: number): CallbackResult {
  const params = new URLSearchParams(search);
  const code = params.get("code"), error = params.get("error"), state = params.get("state");
  if (!code && !error) return { kind: "none" };
  if (!pending || !state || state !== pending.state || now - pending.createdAt > PENDING_MAX_AGE_MS) return { kind: "error", message: CONNECT_ERRORS.mismatch };
  if (error || !code) return { kind: "error", message: error === "access_denied" ? CONNECT_ERRORS.denied : CONNECT_ERRORS.rejected };
  return { kind: "ok", code, verifier: pending.verifier };
}

/** Antwort von GET /api/public/v1/account: nur der Empfehlungscode zählt. */
export function referralCodeFrom(account: unknown): string {
  return mrerminRef(record(account)?.["referral_code"]);
}
