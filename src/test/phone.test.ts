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
    expect(normalizePhone("0712 345 678", "TZ")).toBe("+255712345678");
    expect(normalizePhone("06 12 34 56 78", "MA")).toBe("+212612345678");
    expect(normalizePhone("0772 123 456", "UG")).toBe("+256772123456");
    expect(normalizePhone("71 234 567", "BW")).toBe("+26771234567");
    expect(normalizePhone("82 123 4567", "MZ")).toBe("+258821234567");
    expect(normalizePhone("2 512 345", "SC")).toBe("+2482512345");
    expect(normalizePhone("032 12 345 67", "MG")).toBe("+261321234567");
    expect(normalizePhone("061 234 5678", "SO")).toBe("+252612345678");
    expect(normalizePhone("612 345 678", "ES")).toBe("+34612345678");
    expect(normalizePhone("20 12 34 56", "DK")).toBe("+4520123456");
    expect(normalizePhone("088 123 4567", "MW")).toBe("+265881234567");
    expect(normalizePhone("5812 3456", "LS")).toBe("+26658123456");
    expect(normalizePhone("7612 3456", "SZ")).toBe("+26876123456");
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
    expect(kind("0712345678", "TZ")).toBe("mobile");
    expect(kind("612345678", "ES")).toBe("mobile");
    expect(kind("76123456", "SZ")).toBe("mobile");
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

import { COUNTRIES } from "@/lib/phone";
import { getCountries, getCountryCallingCode } from "libphonenumber-js/max";
describe("weltweite Länderliste", () => {
  it("enthält jedes Land genau einmal mit der offiziellen Vorwahl", () => {
    const codes = COUNTRIES.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of getCountries()) {
      const c = COUNTRIES.find((x) => x.code === code);
      expect(c, code).toBeDefined();
      expect(c?.dial, code).toBe(getCountryCallingCode(code));
    }
    expect(COUNTRIES[0]?.code).toBe("DE");
  });
  it("normalisiert nationale Nummern in neuen Ländern", () => {
    expect(normalizePhone("06 12 34 56 78", "FR")).toBe("+33612345678");
    expect(normalizePhone("(11) 91234-5678", "BR")).toBe("+5511912345678");
    expect(normalizePhone("8 (912) 345-67-89", "RU")).toBe("+79123456789");
    expect(normalizePhone("090-1234-5678", "JP")).toBe("+819012345678");
    expect(normalizePhone("06 1234 5678", "IT")).toBe("+390612345678");
    expect(normalizePhone("050 123 4567", "AE")).toBe("+971501234567");
    expect(kind("0612345678", "FR")).toBe("mobile");
    expect(kind("0612345678", "IT")).toBe("landline");
  });
});
