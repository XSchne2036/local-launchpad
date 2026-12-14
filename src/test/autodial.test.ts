import { describe, expect, it } from "vitest";
import { parseAutodial } from "../lib/autodial";

describe("auto-dial after swipe", () => {
  it("is off by default and when set off", () => {
    expect(parseAutodial(null)).toBeNull();
    expect(parseAutodial("off")).toBeNull();
  });
  it("accepts 0 to 9 seconds only", () => {
    expect(parseAutodial("0")).toBe(0);
    expect(parseAutodial("9")).toBe(9);
    expect(parseAutodial("10")).toBeNull();
    expect(parseAutodial("2.5")).toBeNull();
  });
});
