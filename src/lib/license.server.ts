import { normalizeCode, normalizeEmail } from "./license";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const enc = new TextEncoder();

/** Der Code hängt nur vom Schlüssel und der E-Mail-Adresse ab; es wird nichts gespeichert. */
export async function licenseCode(secret: string, email: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`locallift-pro-v1:${normalizeEmail(email)}`)));
  const chars = Array.from(sig.slice(0, 12), (b) => ALPHABET[b & 31] ?? "A").join("");
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

export function safeEqual(a: string, b: string): boolean {
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export async function checkLicense(secret: string, email: string, code: string): Promise<boolean> {
  return safeEqual(normalizeCode(await licenseCode(secret, email)), normalizeCode(code));
}

// Best-effort brake per running instance against guessing codes or the operator password.
const attempts: number[] = [];
export function reserveAttempt(now = Date.now(), max = 10, windowMs = 60000): boolean {
  while (attempts.length && (attempts[0] ?? 0) <= now - windowMs) attempts.shift();
  if (attempts.length >= max) return false;
  attempts.push(now);
  return true;
}
