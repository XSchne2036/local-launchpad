import { describe, expect, it } from "vitest";
import { dialerQueue, nextDialerLead } from "../lib/dialer";
import type { Lead } from "../lib/builders";
const leads: Lead[] = ["a", "b", "c", "d"].map((id) => ({ id, name: id, region: "ZW", city: "", address: "", category: "", phone: null }));
const now = new Date("2026-12-12T10:00:00Z");
describe("mobile dialer", () => {
  it("excludes closed leads and future callbacks but prioritizes due callbacks", () => {
    const queue = dialerQueue(leads, {
      a: { status: "callback", note: "", callbackAt: "2026-12-12T11:01:00Z" },
      b: { status: "won", note: "" },
      d: { status: "callback", note: "", callbackAt: "2026-12-12T10:30:00Z" },
    }, now);
    expect(queue.map((l) => l.id)).toEqual(["d", "c"]);
  });
  it("never presents a contact again once it is marked as rejected, even with a due callback", () => {
    const queue = dialerQueue(leads, { a: { status: "rejected", note: "" }, c: { status: "rejected", note: "", callbackAt: "2026-12-12T10:10:00Z" } }, now, ["a"]);
    expect(queue.map((l) => l.id)).toEqual(["b", "d"]);
  });
  it("parks skipped leads at the end without deleting them", () => {
    expect(dialerQueue(leads, {}, now, ["a"]).map((l) => l.id)).toEqual(["b", "c", "d", "a"]);
  });
  it("advances without revisiting completed leads or incrementing call counts", () => {
    expect(nextDialerLead(leads, "a", ["b"])).toBe("c");
    expect(nextDialerLead(leads, "d", ["a", "b", "c"])).toBeNull();
  });
});