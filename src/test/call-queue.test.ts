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
});
