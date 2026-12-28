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
});
import { hasWhatsApp, matchesLeadQuery } from "../lib/lead-filters";
describe("WhatsApp-Filter", () => {
  it("zeigt Mobilnummern, aber weder Festnetz noch Einträge ohne Nummer", () => {
    const mobile = { ...lead, phone: "+4915112345678" };
    expect(hasWhatsApp(mobile)).toBe(true);
    expect(matchesLeadFilter(mobile, undefined, "whatsapp")).toBe(true);
    expect(matchesLeadFilter(lead, undefined, "whatsapp")).toBe(false);
    expect(matchesLeadFilter({ ...lead, phone: null }, undefined, "whatsapp")).toBe(false);
  });
});
describe("Volltextsuche im Cockpit", () => {
  const item = { ...lead, name: "Salon Haarmonie", city: "Berlin", category: "Friseur", address: "Kastanienallee 12", phone: "0171 123 4567", email: "info@haarmonie.example" };
  const call = { status: "callback" as const, note: "Chef ab 14 Uhr da", customerResponse: "Will Angebot für Website", callbackAt: "2026-12-29T14:00" };
  it("findet Leads über Name, Stadt, Telefon (auch ohne Leerzeichen), E-Mail, Notiz und Kundenantwort", () => {
    expect(matchesLeadQuery(item, call, "")).toBe(true);
    expect(matchesLeadQuery(item, call, "berlin friseur")).toBe(true);
    expect(matchesLeadQuery(item, call, "01711234567")).toBe(true);
    expect(matchesLeadQuery(item, call, "491711234")).toBe(true);
    expect(matchesLeadQuery(item, call, "haarmonie.example")).toBe(true);
    expect(matchesLeadQuery(item, call, "angebot website")).toBe(true);
    expect(matchesLeadQuery(item, call, "chef 14 uhr")).toBe(true);
    expect(matchesLeadQuery(item, call, "kastanienallee")).toBe(true);
    expect(matchesLeadQuery(item, call, "münchen")).toBe(false);
    expect(matchesLeadQuery(item, call, "berlin klempner")).toBe(false);
  });
});
