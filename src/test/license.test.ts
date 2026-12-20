import { describe, expect, it } from "vitest";
import { PRO, loadLicense, paypalUrl, proLeads, saveLicense } from "../lib/license";
import { checkLicense, licenseCode, reserveAttempt } from "../lib/license.server";

const lead = (id: string) => ({ id, name: id, category: "Handwerk", city: "Berlin", address: "Berlin", phone: "0301234567", region: "DE" });

describe("Pro-Freischaltung", () => {
  it("verlangt 29 € einmalig per PayPal an info@nech.de", () => {
    const url = new URL(paypalUrl());
    expect(url.hostname).toBe("www.paypal.com");
    expect(url.searchParams.get("business")).toBe("info@nech.de");
    expect(url.searchParams.get("amount")).toBe("29.00");
    expect(url.searchParams.get("currency_code")).toBe("EUR");
    expect(PRO.price).toBe(29);
  });
  it("lässt ohne Pro nur Beispiel-Leads in den Power-Dialer", () => {
    const leads = [lead("demo-1"), lead("own-1")];
    expect(proLeads(false, leads, ["demo-1"]).map((l) => l.id)).toEqual(["demo-1"]);
    expect(proLeads(true, leads, ["demo-1"]).map((l) => l.id)).toEqual(["demo-1", "own-1"]);
  });
  it("nimmt den Code nur für die E-Mail-Adresse an, für die er ausgestellt wurde", async () => {
    const code = await licenseCode("geheim", "Kunde@Example.com ");
    expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(await checkLicense("geheim", "kunde@example.com", code.toLowerCase().replaceAll("-", " "))).toBe(true);
    expect(await checkLicense("geheim", "anderer@example.com", code)).toBe(false);
    expect(await checkLicense("anderer-schluessel", "kunde@example.com", code)).toBe(false);
    expect(await checkLicense("geheim", "kunde@example.com", "AAAA-AAAA-AAAA")).toBe(false);
  });
  it("merkt sich die Freischaltung auf dem Gerät", () => {
    const data = new Map<string, string>();
    const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
    expect(loadLicense(store)).toBeNull();
    saveLicense(store, { email: " Kunde@Example.com", code: "abcd-efgh-jklm" });
    expect(loadLicense(store)).toEqual({ email: "kunde@example.com", code: "ABCDEFGHJKLM" });
  });
  it("bremst nach 10 Versuchen pro Minute", () => {
    const start = 1_000_000_000;
    for (let i = 0; i < 10; i++) expect(reserveAttempt(start + i)).toBe(true);
    expect(reserveAttempt(start + 20)).toBe(false);
    expect(reserveAttempt(start + 60_001 + 20)).toBe(true);
  });
});
