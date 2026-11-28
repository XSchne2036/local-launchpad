// Links zu den beiden Website-Buildern für einen Lead.
import { displayPhone } from "./phone";

export type Lead = {
  id: string;
  name: string;
  category: string;
  city: string;
  address: string;
  phone: string | null;
  email?: string | null;
  rating?: number | null;
  rating_count?: number | null;
  google_maps_uri?: string | null;
  region: string;
};

export const MRERMIN_URL =
  (import.meta.env.VITE_MRERMIN_URL as string | undefined) ?? "https://mrermin.wasmer.app";

export function lovablePrompt(l: Lead): string {
  return [
    `Erstelle eine moderne, mobile-first Landingpage für "${l.name}" (${l.category}) in ${l.city}.`,
    `Adresse: ${l.address}. Telefon: ${displayPhone(l.phone, l.region) || "unbekannt"}.`,
    l.rating ? `Google-Bewertung: ${l.rating} ★ aus ${l.rating_count ?? 0} Bewertungen – hervorheben.` : "",
    "Abschnitte: Hero, Leistungen, Über uns, Bewertungen, Öffnungszeiten, Kontaktformular, Google-Maps-Einbettung, WhatsApp-Button.",
    'Kennzeichne die Seite sichtbar als "Automatisch generierte Vorschau-Webseite" mit Button "Das ist mein Unternehmen".',
  ].filter(Boolean).join("\n");
}

export const lovableBuildUrl = (l: Lead) =>
  `https://lovable.dev/?autosubmit=true#prompt=${encodeURIComponent(lovablePrompt(l))}`;

export function mrerminBuildUrl(l: Lead): string {
  const p = new URLSearchParams({
    type: "business",
    name: l.name,
    description: `${l.category} in ${l.city}`,
    location: l.city,
    address: l.address,
    phone: displayPhone(l.phone, l.region),
    source: "locallift",
    lead: l.id,
  });
  return `${MRERMIN_URL}/onboarding?${p.toString()}`;
}

export function mailtoUrl(l: Lead): string {
  const subject = `Ihre neue Webseite – ${l.name}`;
  const body = `Hallo,\n\nwir haben kostenlos eine moderne Vorschau-Webseite für ${l.name} erstellt. Gerne zeige ich sie Ihnen.\n\nMit freundlichen Grüßen`;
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
