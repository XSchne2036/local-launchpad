import { describe, expect, it } from "vitest";
import { assetLinks } from "@/lib/twa";

describe("Google-Play-Nachweis", () => {
  it("veröffentlicht nur Apps mit Paketname und Fingerabdruck", () => {
    expect(assetLinks([])).toEqual([]);
    expect(assetLinks([{ packageName: "de.mrermin.locallift", fingerprints: [] }])).toEqual([]);
    expect(assetLinks([{ packageName: "de.mrermin.locallift", fingerprints: ["AA:BB"] }])).toEqual([{
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: "de.mrermin.locallift", sha256_cert_fingerprints: ["AA:BB"] },
    }]);
  });
});
