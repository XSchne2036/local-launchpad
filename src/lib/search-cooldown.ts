export const SEARCH_COOLDOWN_MS = 15_000;
export const SEARCH_COOLDOWN_KEY = "ll-search-next-at-v1";

type CooldownStorage = Pick<Storage, "getItem" | "setItem">;

export function readSearchDeadline(storage: CooldownStorage): number {
  try {
    const value = Number(storage.getItem(SEARCH_COOLDOWN_KEY));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch { return 0; }
}

export function searchWaitSeconds(initialDeadline: number, sharedDeadline: number, now: number): number {
  return Math.max(0, Math.ceil((Math.max(initialDeadline, sharedDeadline) - now) / 1000));
}

export function reserveSearch(storage: CooldownStorage, initialDeadline: number, fallbackDeadline: number, now: number): { allowed: boolean; deadline: number } {
  const deadline = Math.max(initialDeadline, fallbackDeadline, readSearchDeadline(storage));
  if (deadline > now) return { allowed: false, deadline };
  const next = now + SEARCH_COOLDOWN_MS;
  try { storage.setItem(SEARCH_COOLDOWN_KEY, String(next)); } catch { /* In-memory deadline still prevents repeated clicks in this tab. */ }
  return { allowed: true, deadline: next };
}