import { describe, expect, it } from "vitest";
import { dailyReport, dailyReportText } from "@/lib/daily-report";

const lead = (id: string, name: string) => ({ id, name, category: "", city: "Lusaka", address: "", phone: null, region: "ZM" });
const day = new Date(2026, 11, 15, 18, 0);
const at = (h: number, d = 15) => new Date(2026, 11, d, h, 0).toISOString();

describe("Tagesergebnis", () => {
  const leads = [lead("a", "Kafue Motors"), lead("b", "Zed Salon"), lead("c", "Gestern GmbH"), lead("d", "Nie angerufen")];
  const calls = {
    a: { status: "interested" as const, note: "Will Angebot", callLog: [at(9), at(11)] },
    b: { status: "rejected" as const, note: "", callLog: [at(10)] },
    c: { status: "interested" as const, note: "", callLog: [at(10, 14)] },
    d: { status: "won" as const, note: "" },
  };
  it("zählt nur Anrufe und Kontakte des Tages", () => {
    const r = dailyReport(leads, calls, day);
    expect(r.calls).toBe(3);
    expect(r.contacts).toBe(2);
    expect(r.byStatus).toEqual({ interested: 1, rejected: 1 });
    expect(r.highlights.map((h) => h.name)).toEqual(["Kafue Motors"]);
  });
  it("nennt Interessenten mit Notiz, aber keine Absagen", () => {
    const text = dailyReportText(dailyReport(leads, calls, day), "15.12.2026", (s, v) => s.replace(/\{(\d)\}/g, (_, i: string) => String(v?.[Number(i)] ?? "")));
    expect(text).toContain("3 Anrufe · 2 Kontakte");
    expect(text).toContain("Kafue Motors (Lusaka) – Will Angebot");
    expect(text).not.toContain("Zed Salon");
  });
});
