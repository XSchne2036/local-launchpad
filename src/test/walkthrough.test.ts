import { describe, expect, it } from "vitest";
import { safeHttpUrl, walkthroughText, createLeadMeeting, loadLeadMeeting, meetingInvitation } from "../lib/walkthrough";
import type { Lead } from "../lib/builders";

const lead = (region: string, city = "X"): Lead => ({ id: "1", name: "Salon A", category: "", city, address: "", phone: "1", region });

describe("walkthrough", () => {
  it("keeps one random, customer-data-free Jitsi link per lead across reloads", () => {
    const data = new Map<string, string>();
    const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
    expect(loadLeadMeeting(storage, "Salon A")).toBeNull();
    const url = createLeadMeeting(storage, "Salon A");
    expect(url).toMatch(/^https:\/\/meet\.jit\.si\/LocalLift-[0-9a-f-]{36}$/);
    expect(url).not.toContain("Salon");
    expect(loadLeadMeeting(storage, "Salon A")).toBe(url);
    expect(createLeadMeeting(storage, "Salon A")).toBe(url);
    expect(createLeadMeeting(storage, "another")).not.toBe(url);
  });
  it("rejects invalid stored room links instead of opening an unrelated website", () => {
    expect(loadLeadMeeting({ getItem: () => "https://evil.example", setItem: () => {} }, "1")).toBeNull();
  });
  it("invites in the customer's language with a meeting and optional preview", () => {
    const url = "https://meet.jit.si/room";
    expect(meetingInvitation(lead("ZW"), url, "https://preview.example")).toContain("Hi Salon A");
    expect(meetingInvitation(lead("DE"), url, null)).toContain("Hallo Salon A");
    expect(meetingInvitation(lead("DE"), url, null)).toContain(url);
    expect(meetingInvitation(lead("ZW"), url, "https://preview.example")).toContain("https://preview.example");
    expect(meetingInvitation(lead("DE"), url, null)).not.toContain("null");
  });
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
