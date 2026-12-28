import { describe, it, expect } from "vitest";
import { mrerminBuildUrl } from "@/lib/builders";
describe("mrerminBuildUrl", () => {
  it("uses mrermin.de link API with name and prompt", () => {
    const u = new URL(mrerminBuildUrl({ id: "1", name: "Pizzeria Köln", category: "Pizzeria", city: "Köln", address: "Hauptstr 1", phone: "0221 123", region: "DE" }, "de"));
    expect(u.origin + u.pathname).toBe("https://mrermin.de/entwurf");
    expect(u.searchParams.get("name")).toBe("Pizzeria Köln");
    expect(u.searchParams.get("prompt")).toContain("Pizzeria in Köln");
    expect(u.searchParams.get("ort")).toBe("Köln");
    expect(u.searchParams.has("ref")).toBe(false);
  });
  const lead = { id: "1", name: "Pizzeria Köln", category: "Pizzeria", city: "Köln", address: "Hauptstr 1", phone: "0221 123", region: "DE" };
  it("keeps name, place and prompt inside the mrermin.de limits", () => {
    const u = new URL(mrerminBuildUrl({ ...lead, name: "N".repeat(300), city: "C".repeat(300), address: "A".repeat(5000) }, "de"));
    expect(u.searchParams.get("name")).toHaveLength(120);
    expect(u.searchParams.get("ort")).toHaveLength(120);
    expect(u.searchParams.get("prompt")).toHaveLength(4000);
  });
  it("passes a valid referral code as ref and drops an invalid one", () => {
    expect(new URL(mrerminBuildUrl(lead, "de", " A1B2C3D4E5 ")).searchParams.get("ref")).toBe("a1b2c3d4e5");
    expect(new URL(mrerminBuildUrl(lead, "de", "kein code!")).searchParams.has("ref")).toBe(false);
  });
});
describe("website language follows the lead's country", () => {
  const base = { id: "1", name: "X", category: "Salon", city: "C", address: "", phone: null };
  it("uses the local language regardless of cockpit language", () => {
    expect(new URL(mrerminBuildUrl({ ...base, region: "AT" }, "en")).searchParams.get("prompt")).toContain("Website auf Deutsch");
    expect(new URL(mrerminBuildUrl({ ...base, region: "ZW" }, "de")).searchParams.get("prompt")).toContain("in English");
    expect(new URL(mrerminBuildUrl({ ...base, region: "ID" }, "de")).searchParams.get("prompt")).toContain("in Indonesian");
    expect(new URL(mrerminBuildUrl({ ...base, region: "ES" }, "de")).searchParams.get("prompt")).toContain("in Spanish");
    expect(new URL(mrerminBuildUrl({ ...base, region: "DK" }, "de")).searchParams.get("prompt")).toContain("in Danish");
    expect(new URL(mrerminBuildUrl({ ...base, region: "MZ" }, "de")).searchParams.get("prompt")).toContain("in Portuguese");
    expect(new URL(mrerminBuildUrl({ ...base, region: "MA" }, "de")).searchParams.get("prompt")).toContain("in French");
    expect(new URL(mrerminBuildUrl({ ...base, region: "TZ" }, "de")).searchParams.get("prompt")).toContain("in English");
  });
});

describe("multilingual countries use the city's language", () => {
  it("Belgium and Switzerland", async () => {
    const { siteLanguage } = await import("@/lib/builders");
    expect(siteLanguage("BE", "Liège")).toBe("fr");
    expect(siteLanguage("BE", "Bruxelles")).toBe("fr");
    expect(siteLanguage("BE", "Antwerpen")).toBe("nl");
    expect(siteLanguage("CH", "Genève")).toBe("fr");
    expect(siteLanguage("CH", "Lugano")).toBe("it");
    expect(siteLanguage("CH", "Zürich")).toBe("de");
  });
});


import { siteLanguage as worldLanguage } from "@/lib/builders";
import { describe as d2, expect as e2, it as i2 } from "vitest";
d2("Website-Sprache weltweit", () => {
  i2("folgt der Landessprache und fällt sonst auf Englisch zurück", () => {
    e2(worldLanguage("MX")).toBe("es");
    e2(worldLanguage("FR")).toBe("fr");
    e2(worldLanguage("BR")).toBe("pt");
    e2(worldLanguage("IT")).toBe("it");
    e2(worldLanguage("NL")).toBe("nl");
    e2(worldLanguage("JP")).toBe("en");
    e2(worldLanguage("ZM")).toBe("en");
  });
});
