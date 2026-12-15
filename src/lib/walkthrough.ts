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

const leadMeetingKey = (id: string) => `ll-jitsi-v1:${encodeURIComponent(id)}`;
const JITSI_URL = /^https:\/\/meet\.jit\.si\/LocalLift-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Links contain no customer data and are generated only on an explicit click. */
export function loadLeadMeeting(s: StorageAccess, id: string): string | null {
  const url = s.getItem(leadMeetingKey(id));
  return url && JITSI_URL.test(url) ? url : null;
}

export function createLeadMeeting(s: StorageAccess, id: string): string {
  const saved = loadLeadMeeting(s, id);
  if (saved) return saved;
  const url = `https://meet.jit.si/LocalLift-${crypto.randomUUID()}`;
  s.setItem(leadMeetingKey(id), url);
  return url;
}

const INVITATION = {
  en: "Hi {n}, please join our video call using this link. I will join first. We can look at the preview together on your device:",
  de: "Hallo {n}, hier ist der Link zu unserem Videocall. Ich betrete den Raum zuerst. Wir können die Vorschau gemeinsam auf Ihrem Gerät ansehen:",
  fr: "Bonjour {n}, voici le lien pour notre appel vidéo. Je rejoindrai la salle en premier. Nous pourrons regarder l'aperçu ensemble sur votre appareil :",
  nl: "Hallo {n}, hier is de link voor ons videogesprek. Ik ga eerst de ruimte in. We kunnen het voorbeeld samen op uw apparaat bekijken:",
  id: "Halo {n}, berikut tautan panggilan video kita. Saya akan masuk terlebih dahulu. Kita bisa melihat pratinjau bersama di perangkat Anda:",
  it: "Buongiorno {n}, ecco il link alla nostra videochiamata. Entrerò per primo. Potremo guardare l'anteprima insieme sul suo dispositivo:",
  es: "Hola {n}, aquí tienes el enlace para nuestra videollamada. Entraré primero. Podemos ver la vista previa juntos en tu dispositivo:",
  da: "Hej {n}, her er linket til vores videoopkald. Jeg går ind først. Vi kan se forhåndsvisningen sammen på din enhed:",
  pt: "Olá {n}, aqui está o link para a nossa videochamada. Eu entrarei primeiro. Podemos ver a prévia juntos no seu dispositivo:",
} as const;

export function meetingInvitation(lead: Lead, meetUrl: string, previewUrl: string | null): string {
  const language = siteLanguage(lead.region, `${lead.city} ${lead.address}`);
  return [INVITATION[language].replace("{n}", lead.name), meetUrl, previewUrl].filter(Boolean).join("\n");
}

const TEXT = {
  en: { hi: "Hi {n}, as promised here is the free live preview of your new website. Just tap it and scroll through while we talk:", meet: "Our video call:" },
  de: { hi: "Hallo {n}, wie besprochen hier die kostenlose Live-Vorschau Ihrer neuen Webseite. Einfach antippen und während des Gesprächs durchscrollen:", meet: "Unser Videocall:" },
  fr: { hi: "Bonjour {n}, comme convenu voici l'aperçu gratuit de votre nouveau site. Ouvrez-le simplement pendant notre appel :", meet: "Notre appel vidéo :" },
  nl: { hi: "Hallo {n}, zoals besproken hier de gratis live preview van uw nieuwe website. Open hem gewoon tijdens ons gesprek:", meet: "Ons videogesprek:" },
  id: { hi: "Halo {n}, ini pratinjau gratis website baru Anda. Silakan buka sambil kita berbicara:", meet: "Panggilan video kita:" },
  it: { hi: "Buongiorno {n}, come d'accordo ecco l'anteprima gratuita del suo nuovo sito. La apra pure durante la chiamata:", meet: "La nostra videochiamata:" },
  es: { hi: "Hola {n}, como acordamos, aquí tienes la vista previa gratuita de tu nueva web. Ábrela mientras hablamos:", meet: "Nuestra videollamada:" },
  da: { hi: "Hej {n}, som aftalt er her den gratis forhåndsvisning af din nye hjemmeside. Åbn den gerne mens vi taler:", meet: "Vores videoopkald:" },
  pt: { hi: "Olá {n}, como combinado, aqui está a prévia gratuita do seu novo site. Basta abrir enquanto conversamos:", meet: "A nossa videochamada:" },
} as const;

/** WhatsApp text in the lead's local language with the preview link and optional meeting link. */
export function walkthroughText(lead: Lead, previewUrl: string | null, meetUrl: string | null): string {
  const tx = TEXT[siteLanguage(lead.region, `${lead.city} ${lead.address}`)];
  return [tx.hi.replace("{n}", lead.name), previewUrl, meetUrl ? `${tx.meet} ${meetUrl}` : null].filter(Boolean).join("\n");
}
