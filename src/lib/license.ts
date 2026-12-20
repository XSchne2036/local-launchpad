import type { Lead } from "./builders";

type Store = { getItem(k: string): string | null; setItem(k: string, v: string): void };
const KEY = "ll-pro-v1";

/** Pro = Power-Dialer für eigene Leads; einmalige PayPal-Zahlung, kein Abo. */
export const PRO = { price: 29, currency: "EUR", paypal: "info@nech.de", item: "LocalLift Pro – Power-Dialer" } as const;
export type License = { email: string; code: string };

export const normalizeEmail = (value: string) => value.trim().toLowerCase();
export const normalizeCode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const formatLicenseCode = (value: string) => normalizeCode(value).match(/.{1,4}/g)?.join("-") ?? "";

export function parseLicense(raw: string | null): License | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (v && typeof v === "object" && typeof (v as License).email === "string" && typeof (v as License).code === "string" && (v as License).email && (v as License).code)
      return { email: (v as License).email, code: (v as License).code };
  } catch { /* malformed entry counts as not unlocked */ }
  return null;
}
export const loadLicense = (s: Store) => parseLicense(s.getItem(KEY));
export const saveLicense = (s: Store, license: License) => s.setItem(KEY, JSON.stringify({ email: normalizeEmail(license.email), code: normalizeCode(license.code) }));

/** PayPal-Zahlungsseite mit festem Betrag an den Betreiber. */
export function paypalUrl(): string {
  const p = new URLSearchParams({ cmd: "_xclick", business: PRO.paypal, amount: PRO.price.toFixed(2), currency_code: PRO.currency, item_name: PRO.item, no_shipping: "1" });
  return `https://www.paypal.com/cgi-bin/webscr?${p.toString()}`;
}

/** Ohne Pro laufen nur die Beispiel-Leads durch den Dialer. */
export function proLeads(pro: boolean, leads: Lead[], sampleIds: readonly string[]): Lead[] {
  return pro ? leads : leads.filter((lead) => sampleIds.includes(lead.id));
}
