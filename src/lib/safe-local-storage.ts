type StorageAccess = Pick<Storage, "getItem" | "setItem">;

// Resolve the browser getter only inside guarded operations after hydration.
export function createSafeLocalStorage(resolve: () => StorageAccess) {
  const memory = new Map<string, string>();
  let persistent = true;
  return {
    getItem(key: string): string | null {
      if (persistent) {
        try {
          const value = resolve().getItem(key);
          if (value === null) memory.delete(key);
          else memory.set(key, value);
          return value;
        } catch { persistent = false; }
      }
      return memory.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      memory.set(key, value);
      if (persistent) {
        try { resolve().setItem(key, value); }
        catch { persistent = false; }
      }
    },
    isPersistent: () => persistent,
  };
}

const browserStorage = createSafeLocalStorage(() => window.localStorage);

// Shared by workspace and cooldown; never invoked during server rendering.
export function getSafeLocalStorage() {
  return browserStorage;
}