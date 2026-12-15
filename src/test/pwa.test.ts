import { describe, expect, it } from "vitest";
import { shouldRegisterServiceWorker } from "@/lib/pwa";

const base = { prod: true, framed: false, hostname: "locallift.mrermin.de", search: "" };

describe("offline service worker registration", () => {
  it("is enabled on the published domains", () => {
    expect(shouldRegisterServiceWorker(base)).toBe(true);
    expect(shouldRegisterServiceWorker({ ...base, hostname: "webseitenmacher.lovable.app" })).toBe(true);
    expect(shouldRegisterServiceWorker({ ...base, hostname: "preview-v2--shop.example.com" })).toBe(true);
  });
  it("is refused in dev, iframes, previews and with the kill switch", () => {
    expect(shouldRegisterServiceWorker({ ...base, prod: false })).toBe(false);
    expect(shouldRegisterServiceWorker({ ...base, framed: true })).toBe(false);
    expect(shouldRegisterServiceWorker({ ...base, search: "?sw=off" })).toBe(false);
    for (const hostname of [
      "id-preview--d23aad74-c02f-4579-b0cd-3782843aaca8.lovable.app",
      "id-preview-2--d23aad74.lovable.app",
      "preview--webseitenmacher.gpt-eng.com",
      "project--d23aad74-c02f-4579-b0cd-3782843aaca8-dev.lovable.app",
      "abc.lovableproject.com",
      "lovableproject-dev.com",
      "x.beta.lovable.dev",
    ]) expect(shouldRegisterServiceWorker({ ...base, hostname })).toBe(false);
  });
});
