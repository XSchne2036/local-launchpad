import { useEffect, useRef, useState } from "react";
import { readSearchDeadline, reserveSearch, SEARCH_COOLDOWN_KEY, SEARCH_COOLDOWN_MS, searchWaitSeconds } from "./search-cooldown";
import { getSafeLocalStorage } from "./safe-local-storage";

const browserStorage = getSafeLocalStorage();

// This is a browser workflow guard, not authentication or a global billing quota.
export function useSearchCooldown() {
  const initial = useRef<number | null>(null);
  const shared = useRef(0);
  const [seconds, setSeconds] = useState(SEARCH_COOLDOWN_MS / 1000);

  const refresh = () => {
    const start = initial.current;
    if (start === null) return;
    shared.current = Math.max(shared.current, readSearchDeadline(browserStorage));
    setSeconds(searchWaitSeconds(start, shared.current, Date.now()));
  };

  useEffect(() => {
    initial.current = Date.now() + SEARCH_COOLDOWN_MS;
    refresh();
    const interval = window.setInterval(refresh, 250);
    const onStorage = (event: StorageEvent) => {
      if (event.key === SEARCH_COOLDOWN_KEY || event.key === null) refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const acquire = async () => {
    const attempt = () => {
      const start = initial.current;
      if (start === null) return false;
      const result = reserveSearch(browserStorage, start, shared.current, Date.now());
      shared.current = result.deadline;
      refresh();
      return result.allowed;
    };
    // Serialize reservations between tabs where the browser supports Web Locks.
    try {
      if (navigator.locks) return await navigator.locks.request(SEARCH_COOLDOWN_KEY, attempt);
    } catch { /* Sandboxed browsers may deny Web Locks as well as storage. */ }
    return attempt();
  };

  const deferUntil = (deadline: number) => {
    if (!Number.isFinite(deadline)) return;
    shared.current = Math.max(shared.current, readSearchDeadline(browserStorage), deadline);
    try { browserStorage.setItem(SEARCH_COOLDOWN_KEY, String(shared.current)); } catch { /* Retain the deadline in this tab. */ }
    refresh();
  };

  return { seconds, acquire, deferUntil };
}