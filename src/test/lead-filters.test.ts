import { describe, expect, it } from "vitest";
import { hasCallLink, hasNoWebsite, matchesLeadFilter } from "../lib/lead-filters";
import { telUrl } from "../lib/phone";
const lead = { id: "a", name: "Firma", category: "Handwerk", city: "Berlin", address: "Berlin", phone: "0301234567", region: "DE" };
describe("Gemeinsame Zähler und Filter", () => {
  it("zählt unter Mit Nummer genau die Einträge mit Telefonlink", () => {
    for (const phone of [null, "", "keine Nummer", "0301234567", "+263771234567"]) {
      const item = { ...lead, phone };
      expect(hasCallLink(item)).toBe(!!telUrl(phone, item.region));
      expect(matchesLeadFilter(item, undefined, "phone")).toBe(hasCallLink(item));
    }
    expect(hasCallLink({ ...lead, phone: "keine Nummer" })).toBe(false);
  });
  it("zeigt nur bekannte fehlende Websites, keine unbekannten Altbestände", () => {
    expect(hasNoWebsite(lead)).toBe(false);
    expect(matchesLeadFilter({ ...lead, website: null }, undefined, "no_website")).toBe(true);
    expect(matchesLeadFilter({ ...lead, website: "https://example.test" }, undefined, "no_website")).toBe(false);
  });
});import { hasWhatsApp } from "../lib/lead-filters";
describe("WhatsApp-Filter", () => {
  it("zeigt Mobilnummern, aber weder Festnetz noch Einträge ohne Nummer", () => {
    const mobile = { ...lead, phone: "+4915112345678" };
    expect(hasWhatsApp(mobile)).toBe(true);
    expect(matchesLeadFilter(mobile, undefined, "whatsapp")).toBe(true);
    expect(matchesLeadFilter(lead, undefined, "whatsapp")).toBe(false);
    expect(matchesLeadFilter({ ...lead, phone: null }, undefined, "whatsapp")).toBe(false);
  });
});
