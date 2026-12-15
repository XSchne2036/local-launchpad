// Telefonnummern je Suchland: führende 0 -> Ländercode, wa.me nur Ziffern.
import { parsePhoneNumberFromString } from "libphonenumber-js/max";
// Gemeinsame Tabelle fuer Cockpit, Suchdienst und importierte Alt-Daten.
export type Country = { code: string; dial: string; name: string; trunk: string; flag: string };

export const COUNTRIES: Country[] = [
  { code: "DE", dial: "49", name: "Deutschland", trunk: "0", flag: "🇩🇪" },
  { code: "AT", dial: "43", name: "Österreich", trunk: "0", flag: "🇦🇹" },
  { code: "CH", dial: "41", name: "Schweiz", trunk: "0", flag: "🇨🇭" },
  { code: "LI", dial: "423", name: "Liechtenstein", trunk: "", flag: "🇱🇮" },
  { code: "LU", dial: "352", name: "Luxemburg", trunk: "", flag: "🇱🇺" },
  { code: "BE", dial: "32", name: "Belgien", trunk: "0", flag: "🇧🇪" },
  { code: "US", dial: "1", name: "USA", trunk: "1", flag: "🇺🇸" },
  { code: "CA", dial: "1", name: "Kanada", trunk: "1", flag: "🇨🇦" },
  { code: "GB", dial: "44", name: "Vereinigtes Königreich", trunk: "0", flag: "🇬🇧" },
  { code: "IE", dial: "353", name: "Irland", trunk: "0", flag: "🇮🇪" },
  { code: "AU", dial: "61", name: "Australien", trunk: "0", flag: "🇦🇺" },
  { code: "NZ", dial: "64", name: "Neuseeland", trunk: "0", flag: "🇳🇿" },
  { code: "ZA", dial: "27", name: "Südafrika", trunk: "0", flag: "🇿🇦" },
  { code: "SG", dial: "65", name: "Singapur", trunk: "", flag: "🇸🇬" },
  { code: "IN", dial: "91", name: "Indien", trunk: "0", flag: "🇮🇳" },
  { code: "NG", dial: "234", name: "Nigeria", trunk: "0", flag: "🇳🇬" },
  { code: "GH", dial: "233", name: "Ghana", trunk: "0", flag: "🇬🇭" },
  { code: "KE", dial: "254", name: "Kenia", trunk: "0", flag: "🇰🇪" },
  { code: "JM", dial: "1", name: "Jamaika", trunk: "1", flag: "🇯🇲" },
  { code: "MT", dial: "356", name: "Malta", trunk: "", flag: "🇲🇹" },
  { code: "ZM", dial: "260", name: "Sambia", trunk: "0", flag: "🇿🇲" },
  { code: "ZW", dial: "263", name: "Simbabwe", trunk: "0", flag: "🇿🇼" },
  { code: "PH", dial: "63", name: "Philippinen", trunk: "0", flag: "🇵🇭" },
  { code: "ID", dial: "62", name: "Indonesien", trunk: "0", flag: "🇮🇩" },
  { code: "TZ", dial: "255", name: "Tansania", trunk: "0", flag: "🇹🇿" },
  { code: "MA", dial: "212", name: "Marokko", trunk: "0", flag: "🇲🇦" },
  { code: "UG", dial: "256", name: "Uganda", trunk: "0", flag: "🇺🇬" },
  { code: "BW", dial: "267", name: "Botswana", trunk: "", flag: "🇧🇼" },
  { code: "MZ", dial: "258", name: "Mosambik", trunk: "", flag: "🇲🇿" },
  { code: "SC", dial: "248", name: "Seychellen", trunk: "", flag: "🇸🇨" },
  { code: "MG", dial: "261", name: "Madagaskar", trunk: "0", flag: "🇲🇬" },
  { code: "SO", dial: "252", name: "Somalia", trunk: "0", flag: "🇸🇴" },
  { code: "ES", dial: "34", name: "Spanien", trunk: "", flag: "🇪🇸" },
  { code: "DK", dial: "45", name: "Dänemark", trunk: "", flag: "🇩🇰" },
  { code: "MW", dial: "265", name: "Malawi", trunk: "0", flag: "🇲🇼" },
  { code: "LS", dial: "266", name: "Lesotho", trunk: "", flag: "🇱🇸" },
  { code: "SZ", dial: "268", name: "Eswatini", trunk: "", flag: "🇸🇿" },
];

export const findCountry = (code: string | null | undefined) =>
  COUNTRIES.find((c) => c.code === (code ?? "").toUpperCase());

/** E.164 (+491711234567) oder null, wenn das Land unbekannt ist. */
export function normalizePhone(phone: string | null | undefined, region: string | null | undefined): string | null {
  if (!phone) return null;
  let s = phone.trim().replace(/(\+\d{1,3})\s*\(0\)/, "$1").replace(/[^\d+]/g, "");
  if (!s) return null;
  if (s.startsWith("+")) return "+" + s.replace(/\D/g, "");
  if (s.startsWith("00")) return "+" + s.slice(2);
  const c = findCountry(region);
  if (!c) return null;
  if (c.trunk && s.startsWith(c.trunk) && !(c.trunk === "1" && s.length === 10)) {
    s = s.slice(c.trunk.length);
  } else if (s.startsWith(c.dial) && s.length > c.dial.length + 7) {
    return "+" + s;
  }
  return "+" + c.dial + s;
}

/** Internationale Anzeige, nationale Gruppierung bleibt erhalten. */
export function displayPhone(phone: string | null | undefined, region: string | null | undefined): string {
  if (!phone) return "";
  const e164 = normalizePhone(phone, region);
  if (!e164) return phone;
  const raw = phone.trim().replace(/\s*\(0\)\s*/, " ");
  if (raw.startsWith("+")) return raw.replace(/\s+/g, " ");
  if (raw.startsWith("00")) return "+" + raw.slice(2).replace(/\s+/g, " ");
  const c = findCountry(region);
  if (!c) return e164;
  let rest = raw;
  if (c.trunk && raw.replace(/\D/g, "").startsWith(c.trunk) && e164 !== "+" + raw.replace(/\D/g, "")) {
    rest = raw.replace(new RegExp("^\\D*" + c.trunk), "");
  } else if (e164 === "+" + raw.replace(/\D/g, "")) {
    return e164;
  }
  return `+${c.dial} ${rest.replace(/^[\s\-/]+/, "")}`;
}

export function whatsappUrl(phone: string | null | undefined, region: string | null | undefined, text?: string): string | null {
  const e164 = normalizePhone(phone, region);
  if (!e164) return null;
  return `https://wa.me/${e164.slice(1)}` + (text ? `?text=${encodeURIComponent(text)}` : "");
}

export const telUrl = (phone: string | null | undefined, region: string | null | undefined) => {
  const e164 = normalizePhone(phone, region);
  return e164 ? `tel:${e164}` : null;
};

export type PhoneKind = "mobile" | "landline" | "unknown";

/** Weltweite Mobil/Festnetz-Erkennung über den offiziellen Rufnummernplan (libphonenumber). */
export function phoneKind(phone: string | null | undefined, region: string | null | undefined): PhoneKind {
  const e164 = normalizePhone(phone, region);
  if (!e164) return "unknown";
  const type = parsePhoneNumberFromString(e164)?.getType();
  if (type === "MOBILE" || type === "FIXED_LINE_OR_MOBILE") return "mobile";
  if (type === "FIXED_LINE" || type === "TOLL_FREE" || type === "SHARED_COST" || type === "PREMIUM_RATE" || type === "UAN" || type === "VOIP") return "landline";
  return "unknown";
}

/** Direkter App-Sprung ohne Browser-Zwischenseite. */
export function whatsappAppUrl(phone: string | null | undefined, region: string | null | undefined, text?: string): string | null {
  const e164 = normalizePhone(phone, region);
  if (!e164) return null;
  return `whatsapp://send?phone=${e164.slice(1)}` + (text ? `&text=${encodeURIComponent(text)}` : "");
}
