import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { t, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/impressum")({
  head: () => ({
    meta: [
      { title: t("Impressum") + " — LocalLift" },
      { name: "description", content: t("Informationen zu Betreiber und Kontakt von LocalLift.") },
      { property: "og:title", content: t("Impressum") + " — LocalLift" },
      { property: "og:description", content: t("Informationen zu Betreiber und Kontakt von LocalLift.") },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://locallift.mrermin.de/impressum" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, follow" },
    ],
    links: [{ rel: "canonical", href: "https://locallift.mrermin.de/impressum" }],
  }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  return <LegalPage title={t("Impressum")}>
      <section aria-labelledby="section-0" className="space-y-3"><h2 id="section-0" className="text-xl font-semibold text-foreground">{t("Angaben zum Betreiber")}</h2>
        <p className="font-medium text-foreground">Björn Böttjer</p>
        <p>{t("Betreiber von LocalLift · Kleinunternehmer")}</p>
      </section>
      <section aria-labelledby="section-1" className="space-y-3"><h2 id="section-1" className="text-xl font-semibold text-foreground">{t("Geschäftsanschrift")}</h2>
        <address className="not-italic">Alte Landstr. 7<br />79774 Albbruck<br />{t("Deutschland")}</address>
      </section>
      <section aria-labelledby="section-2" className="space-y-3"><h2 id="section-2" className="text-xl font-semibold text-foreground">{t("Kontakt und Datenschutzanfragen")}</h2>
        <a href="mailto:info@mrermin.de" className="text-primary underline underline-offset-4">info@mrermin.de</a>
      </section>
      <section aria-labelledby="section-3" className="space-y-3"><h2 id="section-3" className="text-xl font-semibold text-foreground">{t("Weitere Pflichtangaben prüfen")}</h2>
        <p>{t("Abhängig vom Betreiber sind Vertretungsberechtigte, Register und Registernummer, Umsatzsteuer-Identifikationsnummer sowie berufsrechtliche Angaben zu ergänzen, sofern einschlägig. Ein zusätzlicher unmittelbarer Kontaktweg und gegebenenfalls eine redaktionell verantwortliche Person sind ebenfalls zu prüfen.")}</p>
      </section>
      <section aria-labelledby="section-4" className="space-y-3"><h2 id="section-4" className="text-xl font-semibold text-foreground">{t("Nutzung für Akquise")}</h2>
        <p>{t("LocalLift erteilt keine Erlaubnis für Werbeanrufe oder Werbenachrichten. Nutzer müssen die Regeln im jeweiligen Zielland und die Rechtsgrundlage für ihre Kundendaten prüfen. Ein Hinweis allein macht unzulässige Akquise nicht zulässig.")}</p>
      </section>
  </LegalPage>;
}
