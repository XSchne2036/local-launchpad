import { getRequest } from "@tanstack/react-start/server";
import { SEARCH_COOLDOWN_MS } from "./search-cooldown";

// Best-effort instance guard only, not a distributed or durable billing quota.
let nextSearchAt = 0;
let searchRunning = false;

export function isLocalRuntime(enabled: boolean): boolean {
  if (!enabled) return false;
  const host = new URL(getRequest().url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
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