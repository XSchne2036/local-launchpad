// Links zu den beiden Website-Buildern für einen Lead.
import { displayPhone } from "./phone";

export type Lead = {
  id: string;
  name: string;
  category: string;
  city: string;
  address: string;
  phone: string | null;
  /** undefined: unknown (old backups); null: no website listed; string: website URL. */
  website?: string | null;
  email?: string | null;
  rating?: number | null;
  rating_count?: number | null;
  google_maps_uri?: string | null;
  region: string;
};

export const MRERMIN_URL =
  (import.meta.env.VITE_MRERMIN_URL as string | undefined) ?? "https://mrermin.de";

export function lovablePrompt(l: Lead, locale: "en" | "de" = "en"): string {
  if (locale === "en") return [
    `Create a modern, mobile-first landing page in English for "${l.name}" (${l.category}) in ${l.city}.`,
    `Address: ${l.address}. Phone: ${displayPhone(l.phone, l.region) || "unknown"}.`,
    l.rating ? `Highlight the Google rating: ${l.rating} stars from ${l.rating_count ?? 0} reviews.` : "",
    "Sections: cover, services, about us, reviews, opening hours, contact form, Google Maps embed, WhatsApp button.",
    'Clearly label the page "Automatically generated preview website" with an "This is my business" button.',
  ].filter(Boolean).join("\n");
  return [
    `Erstelle eine moderne, mobile-first Landingpage auf Deutsch für "${l.name}" (${l.category}) in ${l.city}.`,
    `Adresse: ${l.address}. Telefon: ${displayPhone(l.phone, l.region) || "unbekannt"}.`,
    l.rating ? `Google-Bewertung: ${l.rating} ★ aus ${l.rating_count ?? 0} Bewertungen – hervorheben.` : "",
    "Abschnitte: Hero, Leistungen, Über uns, Bewertungen, Öffnungszeiten, Kontaktformular, Google-Maps-Einbettung, WhatsApp-Button.",
    'Kennzeichne die Seite sichtbar als "Automatisch generierte Vorschau-Webseite" mit Button "Das ist mein Unternehmen".',
  ].filter(Boolean).join("\n");
}

export const lovableBuildUrl = (l: Lead, locale: "en" | "de" = "en") =>
  `https://lovable.dev/?autosubmit=true#prompt=${encodeURIComponent(lovablePrompt(l, locale))}`;

/** Website language per lead country (the lead's local language, not the cockpit language). */
type SiteLang = "de" | "fr" | "nl" | "id" | "it" | "es" | "da" | "pt" | "en";
const SITE_LANGUAGE: Record<string, SiteLang> = {
  DE: "de", AT: "de", CH: "de", LI: "de", LU: "fr", BE: "nl", ID: "id",
  ES: "es", DK: "da", MZ: "pt", MA: "fr", MG: "fr",
};
const LANGUAGE_GROUPS: [SiteLang, string][] = [
  ["es", "MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR GQ"],
  ["fr", "FR MC SN CI ML BF NE TG BJ CM GA CG CD GN TD CF DJ KM HT TN DZ MR BI RE GP MQ GF YT NC PF PM BL MF WF"],
  ["pt", "PT BR AO CV GW ST TL"],
  ["it", "IT SM VA"],
  ["nl", "NL SR AW CW SX BQ"],
  ["da", "FO GL"],
];
for (const [lang, codes] of LANGUAGE_GROUPS) for (const code of codes.split(" ")) SITE_LANGUAGE[code] = lang;
// Multilingual countries: the language of the lead's city/region.
const BE_FR = /bruxelles|brussel|li[eè]ge|luik|charleroi|namur|namen|mons|bergen|tournai|doornik|wavre|waver|arlon|aarlen|verviers|nivelles|louvain-la-neuve|la louvi[eè]re|mouscron|seraing|ottignies|waterloo|braine|spa|dinant|bastogne|marche-en-famenne|huy|ath|soignies|binche|gembloux|wallon|hainaut|luxembourg/i;
const CH_FR = /gen[eè]v|genf|lausanne|fribourg|freiburg im [üu]echtland|neuch[aâ]tel|sion|sitten|yverdon|montreux|vevey|nyon|morges|renens|bulle|la chaux-de-fonds|delémont|delemont|martigny|monthey|sierre|vaud|valais|jura/i;
const CH_IT = /lugano|bellinzona|locarno|mendrisio|chiasso|ascona|ticino|tessin/i;
export function siteLanguage(region: string, place = ""): SiteLang {
  if (region === "BE" && BE_FR.test(place)) return "fr";
  if (region === "CH" && CH_IT.test(place)) return "it";
  if (region === "CH" && CH_FR.test(place)) return "fr";
  return SITE_LANGUAGE[region] ?? "en";
}

export function mrerminPrompt(l: Lead, _locale?: "en" | "de"): string {
  const phone = displayPhone(l.phone, l.region);
  const lang = siteLanguage(l.region, `${l.city} ${l.address}`);
  if (lang === "de") return [`${l.category} in ${l.city}.`, l.address && `Adresse: ${l.address}.`, phone && `Telefon: ${phone}.`,
    "Moderne, mobile Website mit Leistungen, Über uns, Kontakt und Anfahrt. Website auf Deutsch."].filter(Boolean).join(" ");
  const name = { en: "English", fr: "French", nl: "Dutch", id: "Indonesian", it: "Italian", es: "Spanish", da: "Danish", pt: "Portuguese" }[lang];
  return [`${l.category} in ${l.city}.`, l.address && `Address: ${l.address}.`, phone && `Phone: ${phone}.`,
    `Modern, mobile website with services, about us, contact and directions. Write all website text in ${name}.`].filter(Boolean).join(" ");
}

// Link-API von mrermin.de: name + prompt starten die KI-Generierung automatisch.
// Grenzen der Schnittstelle: name/ort 120 Zeichen, prompt 4000 Zeichen; ref ist der Empfehlungscode des Betreibers.
export const MRERMIN_LIMITS = { name: 120, place: 120, prompt: 4000 } as const;
export function mrerminRef(value: unknown): string {
  const ref = typeof value === "string" ? value.trim().toLowerCase() : "";
  return /^[a-z0-9][a-z0-9-]{0,79}$/.test(ref) ? ref : "";
}
const cut = (text: string, max: number) => Array.from(text.trim()).slice(0, max).join("").trim();
export function mrerminBuildUrl(l: Lead, locale: "en" | "de" = "en", ref: unknown = import.meta.env["VITE_MRERMIN_REF"]): string {
  const p = new URLSearchParams({ name: cut(l.name, MRERMIN_LIMITS.name), prompt: cut(mrerminPrompt(l, locale), MRERMIN_LIMITS.prompt), typ: "business" });
  const place = cut(l.city ?? "", MRERMIN_LIMITS.place);
  if (place) p.set("ort", place);
  const code = mrerminRef(ref);
  if (code) p.set("ref", code);
  return `${MRERMIN_URL}/entwurf?${p.toString()}`;
}

export function mailDraft(l: Lead, locale: "en" | "de" = "en"): { subject: string; body: string } {
  const subject = locale === "de" ? `Ihre neue Webseite – ${l.name}` : `Your new website – ${l.name}`;
  const body = locale === "de" ? `Hallo,\n\nwir haben kostenlos eine moderne Vorschau-Webseite für ${l.name} erstellt. Gerne zeige ich sie Ihnen.\n\nMit freundlichen Grüßen` : `Hello,\n\nwe have created a free, modern preview website for ${l.name}. I'd be happy to show it to you.\n\nKind regards`;
  return { subject, body };
}
export function mailtoUrl(l: Lead, locale: "en" | "de" = "en"): string {
  const { subject, body } = mailDraft(l, locale);
  return `mailto:${l.email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function vcardText(l: Lead): string {
  return [
    "BEGIN:VCARD", "VERSION:3.0", `FN:${l.name}`, `ORG:${l.name}`,
    l.phone ? `TEL;TYPE=WORK,VOICE:${displayPhone(l.phone, l.region)}` : "",
    l.email ? `EMAIL;TYPE=WORK:${l.email}` : "",
    l.address ? `ADR;TYPE=WORK:;;${l.address};;;;` : "",
    "END:VCARD",
  ].filter(Boolean).join("\r\n");
}
