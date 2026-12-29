/** Termin-Magnet: callbacks due within this window dock directly under the active lead. */
export const MAGNET_MINUTES = 60;
const CLOSED = new Set(["won", "rejected"]);

export type Urgency = { level: "soon" | "due"; minutes: number };

/** Minutes until callback (negative = overdue); null when none, invalid or the lead is closed. */
export function callbackUrgency(callbackAt: string | undefined, status: string | undefined, now: Date): Urgency | null {
  if (!callbackAt || (status && CLOSED.has(status))) return null;
  const at = new Date(callbackAt).getTime();
  if (Number.isNaN(at)) return null;
  const minutes = Math.round((at - now.getTime()) / 60000);
  if (minutes > MAGNET_MINUTES) return null;
  return { level: minutes <= 10 ? "due" : "soon", minutes };
}

/**
 * Keeps the list order, but moves every lead with a callback due within the window
 * (earliest first) directly below the active lead — or to the top when none is active.
 */
export function orderQueue<T extends { id: string }>(items: T[], activeId: string | undefined, urgencyOf: (item: T) => Urgency | null): T[] {
  let activeUrgent: T | undefined;
  const magnets: { item: T; minutes: number }[] = [];
  const magnetIds = new Set<string>();
  for (const item of items) {
    const u = urgencyOf(item);
    if (!u) continue;
    if (item.id === activeId) {
      activeUrgent = item;
      magnetIds.add(item.id);
      continue;
    }
    magnets.push({ item, minutes: u.minutes });
    magnetIds.add(item.id);
  }
  if (!activeUrgent && magnets.length === 0) return items;
  magnets.sort((a, b) => a.minutes - b.minutes);
  const orderedMagnets = magnets.map((m) => m.item);
  const rest = items.filter((i) => !magnetIds.has(i.id));
  if (activeUrgent) return [activeUrgent, ...orderedMagnets, ...rest];
  const at = rest.findIndex((i) => i.id === activeId);
  return at === -1 ? [...orderedMagnets, ...rest] : [...rest.slice(0, at + 1), ...orderedMagnets, ...rest.slice(at + 1)];
}

/** Chronological callback order for the "Termine" filter: earliest (overdue) first, leads without a valid time last. */
export function sortByCallback<T extends { id: string }>(items: T[], callbackOf: (item: T) => string | undefined): T[] {
  const keyed = items.map((item) => {
    const raw = callbackOf(item);
    const t = raw ? new Date(raw).getTime() : NaN;
    return { item, t: Number.isNaN(t) ? Infinity : t };
  });
  keyed.sort((a, b) => a.t - b.t);
  return keyed.map((k) => k.item);
}

export type Snooze = "hour" | "tomorrow" | "twoDays" | "week";

function localInput(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** New callback time (datetime-local format). +1 hour counts from now; day options keep the original time of day. */
export function snoozeCallback(callbackAt: string | undefined, option: Snooze, now: Date): string {
  if (option === "hour") return localInput(new Date(now.getTime() + 3600000));
  const base = new Date(callbackAt ?? "");
  const d = Number.isNaN(base.getTime()) ? new Date(now) : base;
  const target = new Date(now);
  target.setHours(d.getHours(), d.getMinutes(), 0, 0);
  target.setDate(target.getDate() + (option === "tomorrow" ? 1 : option === "twoDays" ? 2 : 7));
  return localInput(target);
}
