import { describe, expect, it } from "vitest";
import { loadSmtp, saveSmtp, mailSchema, EMPTY_SMTP } from "../lib/smtp";

const s = { ...EMPTY_SMTP, host: "smtp.example.test", user: "a", pass: "b", fromEmail: "agent@example.test" };
describe("SMTP-Einstellungen", () => {
  it("bleiben auf dem Gerät gespeichert und lassen sich entfernen", () => {
    const m = new Map<string, string>();
    const st = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
    saveSmtp(st, s);
    expect(loadSmtp(st)).toEqual(s);
    saveSmtp(st, null);
    expect(loadSmtp(st)).toBeNull();
  });
  it("verlangt gültige Empfänger- und Absenderadresse", () => {
    expect(mailSchema.safeParse({ smtp: s, to: "kein-mail", subject: "x", text: "y" }).success).toBe(false);
    expect(mailSchema.safeParse({ smtp: { ...s, fromEmail: "" }, to: "k@x.de", subject: "x", text: "y" }).success).toBe(false);
    expect(mailSchema.safeParse({ smtp: s, to: "k@x.de", subject: "x", text: "y" }).success).toBe(true);
  });
});
