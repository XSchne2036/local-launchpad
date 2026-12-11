import { siteLanguage, type Lead } from "./builders";

type StorageAccess = Pick<Storage, "getItem" | "setItem">;
const KEY = "ll-meet-url-v1";

/** Only http(s) links are accepted; anything else returns null. */
export function safeHttpUrl(raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch { return null; }
}

export const loadMeetUrl = (s: StorageAccess) => s.getItem(KEY) ?? "";
export const saveMeetUrl = (s: StorageAccess, url: string) => s.setItem(KEY, url.trim());

const TEXT = {
  en: { hi: "Hi {n}, as promised here is the free live preview of your new website. Just tap it and scroll through while we talk:", meet: "Our video call:" },
  de: { hi: "Hallo {n}, wie besprochen hier die kostenlose Live-Vorschau Ihrer neuen Webseite. Einfach antippen und während des Gesprächs durchscrollen:", meet: "Unser Videocall:" },
  fr: { hi: "Bonjour {n}, comme convenu voici l'aperçu gratuit de votre nouveau site. Ouvrez-le simplement pendant notre appel :", meet: "Notre appel vidéo :" },
  nl: { hi: "Hallo {n}, zoals besproken hier de gratis live preview van uw nieuwe website. Open hem gewoon tijdens ons gesprek:", meet: "Ons videogesprek:" },
  id: { hi: "Halo {n}, ini pratinjau gratis website baru Anda. Silakan buka sambil kita berbicara:", meet: "Panggilan video kita:" },
  it: { hi: "Buongiorno {n}, come d'accordo ecco l'anteprima gratuita del suo nuovo sito. La apra pure durante la chiamata:", meet: "La nostra videochiamata:" },
} as const;

/** WhatsApp text in the lead's local language with the preview link and optional meeting link. */
export function walkthroughText(lead: Lead, previewUrl: string | null, meetUrl: string | null): string {
  const tx = TEXT[siteLanguage(lead.region, `${lead.city} ${lead.address}`)];
  return [tx.hi.replace("{n}", lead.name), previewUrl, meetUrl ? `${tx.meet} ${meetUrl}` : null].filter(Boolean).join("\n");
}
