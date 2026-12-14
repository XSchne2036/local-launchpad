type Store = { getItem(k: string): string | null; setItem(k: string, v: string): void };
const KEY = "ll-autodial-v1";

/** Seconds to wait before dialing after a swipe (0-9), or null when auto-dial is off. */
export function parseAutodial(raw: string | null): number | null {
  if (raw === null || raw === "off") return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n <= 9 ? n : null;
}
export const loadAutodial = (s: Store) => parseAutodial(s.getItem(KEY));
export const saveAutodial = (s: Store, v: number | null) => s.setItem(KEY, v === null ? "off" : String(v));
