import { describe, expect, it } from "vitest";
import { normalizePhone, whatsappUrl, displayPhone } from "@/lib/phone";

describe("Telefonnummern je Suchland", () => {
  it("führende 0 bekommt den Ländercode des gewählten Landes", () => {
    expect(normalizePhone("0171 1234567", "DE")).toBe("+491711234567");
    expect(normalizePhone("0812-3456-789", "ID")).toBe("+628123456789");
    expect(normalizePhone("0917 123 4567", "PH")).toBe("+639171234567");
    expect(normalizePhone("020 7946 0958", "GB")).toBe("+442079460958");
    expect(normalizePhone("0977 123456", "ZM")).toBe("+260977123456");
    expect(normalizePhone("077 123 4567", "ZW")).toBe("+263771234567");
    expect(normalizePhone("01 234 5678", "AT")).toBe("+4312345678");
  });
  it("internationale Nummern bleiben wie sie sind", () => {
    expect(normalizePhone("+49 (0)30 123456", "ID")).toBe("+4930123456");
    expect(normalizePhone("0041 44 123 45 67", "DE")).toBe("+41441234567");
  });
  it("wa.me-Links bestehen nur aus Ziffern", () => {
    expect(whatsappUrl("0171 1234567", "DE")).toBe("https://wa.me/491711234567");
    expect(whatsappUrl("(212) 555-0123", "US")).toBe("https://wa.me/12125550123");
    expect(whatsappUrl("0812 345", undefined)).toBeNull();
  });
  it("Anzeige zeigt den Ländercode", () => {
    expect(displayPhone("0171 1234567", "DE")).toBe("+49 171 1234567");
  });
});

import { phoneKind as kind, whatsappAppUrl } from "@/lib/phone";
describe("phoneKind", () => {
  it("erkennt Mobilnummern weltweit", () => {
    expect(kind("0971234567", "ZM")).toBe("mobile");
    expect(kind("0241234567", "GH")).toBe("mobile");
    expect(kind("0412345678", "AU")).toBe("mobile");
    expect(kind("081234567890", "ID")).toBe("mobile");
    expect(kind("01711234567", "DE")).toBe("mobile");
  });
  it("erkennt Festnetz", () => {
    expect(kind("0211234567", "ZM")).toBe("landline");
    expect(kind("0302123456", "GH")).toBe("landline");
    expect(kind("0292345678", "AU")).toBe("landline");
    expect(kind("08912345678", "DE")).toBe("landline");
  });
  it("baut den direkten App-Link", () => {
    expect(whatsappAppUrl("0971234567", "ZM")).toBe("whatsapp://send?phone=260971234567");
  });
});
