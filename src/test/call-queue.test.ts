import { describe, expect, it } from "vitest";
import { callbackUrgency, orderQueue } from "@/lib/call-queue";

const now = new Date("2026-12-10T14:00:00");
describe("call queue", () => {
  it("pulls callbacks from 60 minutes before", () => {
    expect(callbackUrgency("2026-12-10T15:00", "callback", now)).toEqual({ level: "soon", minutes: 60 });
    expect(callbackUrgency("2026-12-10T15:01", "callback", now)).toBeNull();
    expect(callbackUrgency("2026-12-10T13:30", "callback", now)?.level).toBe("due");
    expect(callbackUrgency("2026-12-10T14:30", "won", now)).toBeNull();
  });
  it("docks due callbacks directly under the active lead, earliest first", () => {
    const due: Record<string, number> = { d: 40, e: -5 };
    const items = ["a", "b", "c", "d", "e"].map((id) => ({ id }));
    const order = orderQueue(items, "b", (i) => (i.id in due ? { level: "soon", minutes: due[i.id] ?? 0 } : null));
    expect(order.map((i) => i.id)).toEqual(["a", "b", "e", "d", "c"]);
  });
  it("keeps an active due callback pinned at the top with other due callbacks right below", () => {
    const due: Record<string, number> = { d: 40, e: -5 };
    const items = ["a", "b", "c", "d", "e"].map((id) => ({ id }));
    const order = orderQueue(items, "e", (i) => (i.id in due ? { level: "soon", minutes: due[i.id] ?? 0 } : null));
    expect(order.map((i) => i.id)).toEqual(["e", "d", "a", "b", "c"]);
    const solo = orderQueue(items, "e", (i) => (i.id === "e" ? { level: "due", minutes: -5 } : null));
    expect(solo.map((i) => i.id)).toEqual(["e", "a", "b", "c", "d"]);
  });
});

import { snoozeCallback, sortByCallback } from "@/lib/call-queue";
import { leadsCsv } from "@/lib/export-csv";
describe("callback sorting and snooze", () => {
  it("sorts the Termine filter chronologically, overdue first", () => {
    const at: Record<string, string> = { a: "2026-12-11T09:00", b: "2026-12-10T13:00", c: "2026-12-10T16:00" };
    expect(sortByCallback([{ id: "a" }, { id: "x" }, { id: "b" }, { id: "c" }], (i) => at[i.id]).map((i) => i.id)).toEqual(["b", "c", "a", "x"]);
  });
  it("snoozes from now or to a later day at the same time", () => {
    expect(snoozeCallback("2026-12-10T13:30", "hour", now)).toBe("2026-12-10T15:00");
    expect(snoozeCallback("2026-12-10T13:30", "tomorrow", now)).toBe("2026-12-11T13:30");
    expect(snoozeCallback("2026-12-10T13:30", "week", now)).toBe("2026-12-17T13:30");
  });
  it("exports leads as Excel CSV", () => {
    const csv = leadsCsv([{ id: "1", name: 'A "B"', category: "", city: "X", address: "", phone: "+49", region: "DE", website: null }], { "1": { status: "callback", note: "n", callLog: ["2026-12-10T14:00:00Z"] } }, (s) => s);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"A ""B""";"+49";"DE";"X";"";"";"keine";"callback";"";"1";"2026-12-10 14:00"');
  });
  it("keeps 1,000 leads with 500 due callbacks ordered correctly without quadratic slowdown", () => {
    const items = Array.from({ length: 1000 }, (_, i) => ({ id: `l-${i}` }));
    const due = new Map<string, number>();
    for (let i = 0; i < 500; i++) due.set(`l-${i * 2}`, 50 - (i % 60));
    const start = performance.now();
    const ordered = orderQueue(items, "l-1", (item) => {
      const m = due.get(item.id);
      return m !== undefined ? { level: m <= 10 ? "due" : "soon", minutes: m } : null;
    });
    const elapsed = performance.now() - start;
    expect(ordered).toHaveLength(1000);
    expect(ordered[0]?.id).toBe("l-1");
    expect(due.get(ordered[1]!.id)).toBe(-9);
    expect(elapsed).toBeLessThan(100);
  });
});
