import { describe, it, expect } from "vitest";
import { mrerminBuildUrl } from "@/lib/builders";
describe("mrerminBuildUrl", () => {
  it("uses mrermin.de link API with name and prompt", () => {
    const u = new URL(mrerminBuildUrl({ id: "1", name: "Pizzeria Köln", category: "Pizzeria", city: "Köln", address: "Hauptstr 1", phone: "0221 123", region: "DE" }, "de"));
    expect(u.origin + u.pathname).toBe("https://mrermin.de/entwurf");
    expect(u.searchParams.get("name")).toBe("Pizzeria Köln");
    expect(u.searchParams.get("prompt")).toContain("Pizzeria in Köln");
    expect(u.searchParams.get("ort")).toBe("Köln");
  });
});
