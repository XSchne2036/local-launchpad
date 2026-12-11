import { describe, expect, it } from "vitest";
import { searchInput, placesToLeads, legacyLeads } from "../lib/places";

describe("TypeScript-Suche und Datenmigration", () => {
  it("erzeugt aus einer leeren Ergebnisliste keine Leads", () => {
    expect(placesToLeads([], { query: "Friseur in Berlin", region: "DE", pages: 2, noWeb: true })).toEqual([]);
  });
  it("übernimmt auf Wunsch nur Treffer mit Telefonlink", () => {
    const items = [{ id: "phone", nationalPhoneNumber: "0301234567" }, { id: "no-phone" }, { id: "bad", nationalPhoneNumber: "keine Nummer" }];
    const input = { query: "Friseur in Berlin", region: "DE", pages: 1, noWeb: false };
    expect(placesToLeads(items, input)).toHaveLength(3);
    expect(placesToLeads(items, { ...input, onlyPhone: true }).map((lead) => lead.id)).toEqual(["phone"]);
  });
  it("verwendet den Suchlandcode bei nationalen Nummern mit fuehrender 0", () => {
    expect(placesToLeads([{ id: "place", nationalPhoneNumber: "081234567890" }], { query: "Restaurant in Bali", region: "ID", pages: 2, noWeb: true })[0]?.phone).toBe("+6281234567890");
  });
  it("filtert vorhandene Webseiten nur bei aktivierter Auswahl", () => {
    const input = { query: "Friseur in Berlin", region: "DE", pages: 2, noWeb: true };
    const items = [{ id: "with-site", websiteUri: "https://example.test" }, { id: "without-site" }];
    expect(placesToLeads(items, input).map((lead) => lead.id)).toEqual(["without-site"]);
    expect(placesToLeads(items, { ...input, noWeb: false })).toHaveLength(2);
    expect(placesToLeads(items, { ...input, noWeb: false }).map((lead) => lead.website)).toEqual(["https://example.test", null]);
  });
  it("bindet die Seitenzahl an die bisherigen Grenzen von 1 bis 5", () => {
    const input = { query: "Friseur", region: "DE", noWeb: true };
    expect(searchInput.safeParse({ ...input, pages: 0 }).success).toBe(false);
    expect(searchInput.safeParse({ ...input, pages: 6 }).success).toBe(false);
    expect(searchInput.safeParse({ ...input, pages: 5 }).success).toBe(true);
  });
  it("importiert die bisherigen JSON-Lead-Dateien mit korrekter Vorwahl", () => {
    expect(legacyLeads([{ id: "old", name: "Firma", primary_type: "hair_salon", source_query: "Friseur in Berlin", phone: "0301234567", region_code: "DE" }])[0]).toMatchObject({ id: "old", city: "Berlin", category: "hair salon", phone: "+49301234567", region: "DE" });
  });
  it("erhält Website-Angaben beim Altimport ohne unbekannte Angaben als fehlend auszugeben", () => {
    const rows = [{ id: "a", name: "Alt" }, { id: "b", name: "Keine", website: null }, { id: "c", name: "Mit", website: "https://example.test" }];
    expect(legacyLeads(rows).map((lead) => lead.website)).toEqual([undefined, null, "https://example.test"]);
  });
});