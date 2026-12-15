// Übergabe Agent → Firma: Ende-zu-Ende-verschlüsselt mit dem Schlüssel der Firma (ECDH P-256 + AES-GCM), nur auf dem Gerät.
// LocalLift überträgt und speichert die Datei nicht; der Versand läuft über einen selbst gewählten Weg.
import { fromBase64, toBase64 } from "./secure-backup";

export const HANDOVER_FORMAT = "locallift-handover-v1";
const KEY = "ll-handover-v1";
const CURVE = { name: "ECDH", namedCurve: "P-256" } as const;
type StorageAccess = Pick<Storage, "getItem" | "setItem">;
export type HandoverFile = { format: typeof HANDOVER_FORMAT; to: string; epk: string; salt: string; iv: string; data: string };
type Stored = { own?: { publicKey: string; privateJwk: JsonWebKey }; peer?: { publicKey: string } };

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function read(storage: StorageAccess): Stored {
  try {
    const value: unknown = JSON.parse(storage.getItem(KEY) ?? "{}");
    if (!record(value)) return {};
    const own = value["own"], peer = value["peer"];
    return {
      ...(record(own) && typeof own["publicKey"] === "string" && record(own["privateJwk"]) ? { own: { publicKey: own["publicKey"], privateJwk: own["privateJwk"] as JsonWebKey } } : {}),
      ...(record(peer) && typeof peer["publicKey"] === "string" ? { peer: { publicKey: peer["publicKey"] } } : {}),
    };
  } catch { return {}; }
}
const toUrl = (b64: string) => b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromUrl = (text: string) => text.replace(/-/g, "+").replace(/_/g, "/");

async function importPublic(publicKey: string): Promise<CryptoKey> {
  const raw = fromBase64(publicKey);
  if (raw.length !== 65 || raw[0] !== 4) throw new Error("invalid");
  return crypto.subtle.importKey("raw", raw, CURVE, false, []);
}
async function aesKey(privateKey: CryptoKey, publicKey: CryptoKey, salt: Uint8Array<ArrayBuffer>) {
  const shared = await crypto.subtle.deriveBits({ name: "ECDH", public: publicKey }, privateKey, 256);
  const material = await crypto.subtle.importKey("raw", shared, "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt, info: new TextEncoder().encode(HANDOVER_FORMAT) }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

/** Kurzer Prüfcode zum Vergleichen auf beiden Geräten, z. B. "A1B2-C3D4-E5F6". */
export async function fingerprint(publicKey: string): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", fromBase64(publicKey)));
  const hex = [...hash.subarray(0, 6)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

/** Firma: Empfangsschlüssel einmalig auf diesem Gerät erzeugen; der private Teil verlässt das Gerät nicht. */
export async function ensureOwnKey(storage: StorageAccess): Promise<string> {
  const stored = read(storage);
  if (stored.own) return stored.own.publicKey;
  const pair = await crypto.subtle.generateKey(CURVE, true, ["deriveBits"]);
  const publicKey = toBase64(new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)));
  storage.setItem(KEY, JSON.stringify({ ...stored, own: { publicKey, privateJwk: await crypto.subtle.exportKey("jwk", pair.privateKey) } }));
  return publicKey;
}
export const ownKey = (storage: StorageAccess): string | null => read(storage).own?.publicKey ?? null;
export const pairedKey = (storage: StorageAccess): string | null => read(storage).peer?.publicKey ?? null;

/** Der Schlüssel steht hinter "#", damit er beim Öffnen nicht an den Server gesendet wird. */
export function pairingLink(origin: string, publicKey: string): string {
  return `${origin}/admin#pair=${toUrl(publicKey)}`;
}
/** Liest einen Kopplungs-Link oder -Code; gibt null zurück, wenn er kein gültiger Schlüssel ist. */
export async function parsePairing(text: string): Promise<string | null> {
  const code = (/pair=([A-Za-z0-9_-]+)/.exec(text)?.[1] ?? text).trim();
  if (!/^[A-Za-z0-9_+/=-]{80,100}$/.test(code)) return null;
  try {
    const publicKey = toBase64(fromBase64(fromUrl(code)));
    await importPublic(publicKey);
    return publicKey;
  } catch { return null; }
}
export function savePairing(storage: StorageAccess, publicKey: string | null): void {
  const { own } = read(storage);
  storage.setItem(KEY, JSON.stringify({ ...(own ? { own } : {}), ...(publicKey ? { peer: { publicKey } } : {}) }));
}

export function isHandover(value: unknown): value is HandoverFile {
  return record(value) && value["format"] === HANDOVER_FORMAT
    && ["to", "epk", "salt", "iv", "data"].every((key) => typeof value[key] === "string");
}

/** Agent: verschlüsselt für genau einen Empfänger; jede Übergabe nutzt einen neuen Einmalschlüssel. */
export async function sealHandover(value: unknown, recipient: string): Promise<HandoverFile> {
  const target = await importPublic(recipient);
  const once = await crypto.subtle.generateKey(CURVE, true, ["deriveBits"]);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await aesKey(once.privateKey, target, salt);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(value)));
  return { format: HANDOVER_FORMAT, to: await fingerprint(recipient), epk: toBase64(new Uint8Array(await crypto.subtle.exportKey("raw", once.publicKey))),
    salt: toBase64(salt), iv: toBase64(iv), data: toBase64(new Uint8Array(data)) };
}

/** Firma: öffnet nur Übergaben, die für den Schlüssel dieses Geräts verschlüsselt wurden. */
export async function openHandover(storage: StorageAccess, file: HandoverFile): Promise<unknown> {
  const own = read(storage).own;
  if (!own) throw new Error("Diese Übergabe ist für ein anderes Gerät verschlüsselt. Nichts importiert.");
  if (file.to !== await fingerprint(own.publicKey)) throw new Error("Diese Übergabe ist für ein anderes Gerät verschlüsselt. Nichts importiert.");
  try {
    const privateKey = await crypto.subtle.importKey("jwk", own.privateJwk, CURVE, false, ["deriveBits"]);
    const key = await aesKey(privateKey, await importPublic(file.epk), fromBase64(file.salt));
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(file.iv) }, key, fromBase64(file.data));
    return JSON.parse(new TextDecoder().decode(plain)) as unknown;
  } catch { throw new Error("Übergabe beschädigt oder verändert. Nichts importiert."); }
}
