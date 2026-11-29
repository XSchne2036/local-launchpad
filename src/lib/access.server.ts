import { getCookie, setCookie, getRequest } from "@tanstack/react-start/server";
import { SEARCH_COOLDOWN_MS } from "./search-cooldown";

const COOKIE = "locallift-search-session";
const HOURS = 8;
// Best-effort instance guard only, not a distributed or durable billing quota.
let nextSearchAt = 0;
let searchRunning = false;

export function isLocalRuntime(enabled: boolean): boolean {
  if (!enabled) return false;
  const host = new URL(getRequest().url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

async function signature(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export async function hasSearchAccess(secret: string | undefined, local: boolean): Promise<boolean> {
  if (isLocalRuntime(local)) return true;
  if (!secret) return false;
  const token = getCookie(COOKIE);
  if (!token) return false;
  const [expires, id, supplied, extra] = token.split(".");
  if (!expires || !id || !supplied || extra || !Number.isFinite(Number(expires)) || Number(expires) <= Date.now()) return false;
  const expected = await signature(`${expires}.${id}`, secret);
  if (supplied.length !== expected.length) return false;
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= supplied.charCodeAt(i) ^ expected.charCodeAt(i);
  return difference === 0;
}

export async function startSearchSession(secret: string | undefined, local: boolean): Promise<boolean> {
  if (isLocalRuntime(local)) return true;
  if (!secret) return false;
  const request = getRequest();
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return false;
  if (await hasSearchAccess(secret, false)) return true;
  const expires = String(Date.now() + HOURS * 60 * 60 * 1000);
  const payload = `${expires}.${crypto.randomUUID()}`;
  setCookie(COOKIE, `${payload}.${await signature(payload, secret)}`, {
    httpOnly: true, secure: new URL(getRequest().url).protocol === "https:", sameSite: "strict", path: "/", maxAge: HOURS * 60 * 60,
  });
  return true;
}

export function reserveServerSearch(now = Date.now()): { allowed: boolean; retryAt: number } {
  if (searchRunning || nextSearchAt > now) return { allowed: false, retryAt: Math.max(nextSearchAt, now + (searchRunning ? SEARCH_COOLDOWN_MS : 0)) };
  nextSearchAt = now + SEARCH_COOLDOWN_MS;
  searchRunning = true;
  return { allowed: true, retryAt: nextSearchAt };
}

export function finishServerSearch() {
  searchRunning = false;
}