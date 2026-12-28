import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, resolveLocale, LOCALE_KEY, translate } from "../lib/i18n";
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
  it("translates exact keys and parameterized templates in both directions", () => {
    expect(translate("en", "Deutschland")).toBe("Germany");
    expect(translate("de", "Germany")).toBe("Deutschland");
    expect(translate("en", "{0} Treffer", [12])).toBe("12 matches");
    expect(translate("en", "12 Treffer")).toBe("12 matches");
    expect(translate("de", "12 matches")).toBe("12 Treffer");
  });
});