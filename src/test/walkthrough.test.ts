import { describe, expect, it } from "vitest";
import { safeHttpUrl, walkthroughText } from "../lib/walkthrough";
import type { Lead } from "../lib/builders";

const lead = (region: string, city = "X"): Lead => ({ id: "1", name: "Salon A", category: "", city, address: "", phone: "1", region });

describe("walkthrough", () => {
  it("text uses the lead's language and carries both links", () => {
    const en = walkthroughText(lead("ZW", "Harare"), "https://a.example/", "https://meet.google.com/x");
    expect(en).toContain("Hi Salon A");
    expect(en).toContain("https://a.example/");
    expect(en).toContain("https://meet.google.com/x");
    expect(walkthroughText(lead("DE"), "https://a.example/", null)).toContain("Hallo Salon A");
    expect(walkthroughText(lead("DE"), null, null)).not.toContain("Videocall");
  });
  it("only accepts http links", () => {
    expect(safeHttpUrl("meet.google.com/abc")).toBe("https://meet.google.com/abc");
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpUrl("")).toBeNull();
  });
});
