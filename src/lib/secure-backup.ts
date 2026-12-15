// Passwortgeschützte Sicherung: Ver- und Entschlüsselung ausschließlich auf dem Gerät (WebCrypto, AES-GCM).
export const BACKUP_FORMAT = "locallift-encrypted-v1";
export const MIN_PASSPHRASE = 8;
const ITERATIONS = 250_000;
export type EncryptedBackup = { format: typeof BACKUP_FORMAT; iterations: number; salt: string; iv: string; data: string };

export function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
export function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  const raw = atob(text);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}
async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export function isEncryptedBackup(value: unknown): value is EncryptedBackup {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return v["format"] === BACKUP_FORMAT && typeof v["iterations"] === "number" && v["iterations"] >= 100_000 && v["iterations"] <= 5_000_000
    && typeof v["salt"] === "string" && typeof v["iv"] === "string" && typeof v["data"] === "string";
}

export async function encryptBackup(value: unknown, passphrase: string): Promise<EncryptedBackup> {
  if (passphrase.length < MIN_PASSPHRASE) throw new Error("Das Passwort braucht mindestens 8 Zeichen.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, ITERATIONS);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(value)));
  return { format: BACKUP_FORMAT, iterations: ITERATIONS, salt: toBase64(salt), iv: toBase64(iv), data: toBase64(new Uint8Array(data)) };
}

/** Falsches Passwort und veränderte Dateien werden beide abgewiesen. */
export async function decryptBackup(backup: EncryptedBackup, passphrase: string): Promise<unknown> {
  try {
    const key = await deriveKey(passphrase, fromBase64(backup.salt), backup.iterations);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(backup.iv) }, key, fromBase64(backup.data));
    return JSON.parse(new TextDecoder().decode(plain)) as unknown;
  } catch { throw new Error("Falsches Passwort oder beschädigte Datei. Nichts importiert."); }
}
