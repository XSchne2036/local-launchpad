import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, resolveLocale, LOCALE_KEY } from "../lib/i18n";
import { createSafeLocalStorage } from "../lib/safe-local-storage";

describe("language preference", () => {
  it("defaults to English for new visitors", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(resolveLocale(null)).toBe("en");
  });
  it("retains an explicitly chosen German preference", () => {
    expect(resolveLocale("de")).toBe("de");
  });
  it("accepts English and rejects unsupported language preferences", () => {
    expect(resolveLocale("en")).toBe("en");
    expect(resolveLocale("id")).toBe("en");
  });
  it("keeps a language choice available with blocked storage", () => {
    const storage = createSafeLocalStorage(() => { throw new Error("Storage denied"); });
    storage.setItem(LOCALE_KEY, "de");
    expect(resolveLocale(storage.getItem(LOCALE_KEY))).toBe("de");
    expect(storage.isPersistent()).toBe(false);
  });
});