import { getCookie, setCookie, getRequest } from "@tanstack/react-start/server";

const COOKIE = "locallift-search-session";
const HOURS = 8;

export function isLocalRuntime(enabled: boolean): boolean {
  if (!enabled) return false;
  const host = new URL(getRequest().url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

async function signature(payload: string, password: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export async function hasSearchAccess(password: string | undefined, local: boolean): Promise<boolean> {
  if (isLocalRuntime(local)) return true;
  if (!password || password.length < 12) return false;
  const token = getCookie(COOKIE);
  if (!token) return false;
  const [expires, supplied] = token.split(".");
  if (!expires || !supplied || Number(expires) < Date.now()) return false;
  const expected = await signature(expires, password);
  if (supplied.length !== expected.length) return false;
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= supplied.charCodeAt(i) ^ expected.charCodeAt(i);
  return difference === 0;
}

export async function unlockSearch(supplied: string, password: string | undefined): Promise<boolean> {
  if (!password || password.length < 12 || supplied !== password) return false;
  const expires = String(Date.now() + HOURS * 60 * 60 * 1000);
  setCookie(COOKIE, `${expires}.${await signature(expires, password)}`, {
    httpOnly: true, secure: new URL(getRequest().url).protocol === "https:", sameSite: "strict", path: "/", maxAge: HOURS * 60 * 60,
  });
  return true;
}