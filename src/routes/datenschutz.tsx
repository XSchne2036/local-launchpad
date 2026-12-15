import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { t, useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/datenschutz")({
  head: () => ({
    meta: [
      { title: t("Datenschutzerklärung") + " — LocalLift" },
      { name: "description", content: t("Informationen zu lokalen Daten, Hosting und externen Diensten von LocalLift.") },
      { property: "og:title", content: t("Datenschutzerklärung") + " — LocalLift" },
      { property: "og:description", content: t("Informationen zu lokalen Daten, Hosting und externen Diensten von LocalLift.") },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://locallift.mrermin.de/datenschutz" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, follow" },
    ],
    links: [{ rel: "canonical", href: "https://locallift.mrermin.de/datenschutz" }],
  }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  return <LegalPage title={t("Datenschutzerklärung")}>
      <section aria-labelledby="section-0" className="space-y-3"><h2 id="section-0" className="text-xl font-semibold text-foreground">{t("Verantwortlicher und Geltungsbereich")}</h2>
        <p>{t("Diese Erklärung beschreibt den derzeitigen technischen Stand von LocalLift als Website und installierbare Web-App. Verantwortlicher ist Björn Böttjer, Alte Landstr. 7, 79774 Albbruck, Deutschland. Kontakt: info@mrermin.de; siehe Impressum. Eine spätere Store-App oder neue Funktion erfordert eine erneute Prüfung.")}</p>
        <p>{t("Die nutzende Firma entscheidet über Zwecke und Rechtsgrundlagen ihrer eigenen Kundenverwaltung und Akquise. Welche datenschutzrechtliche Rolle der LocalLift-Betreiber bei einzelnen Serveraktionen übernimmt, muss vor dem Launch vertraglich geklärt werden.")}</p>
      </section>
      <section aria-labelledby="section-1" className="space-y-3"><h2 id="section-1" className="text-xl font-semibold text-foreground">{t("Lokale Kundendaten und Offline-Speicher")}</h2>
        <p>{t("Leads, Gesprächsnotizen, Kundenantworten, Rückrufzeiten, Anrufhistorie, Kampagnen und Einstellungen werden im Browser auf Ihrem Gerät gespeichert. Die veröffentlichte App legt dafür keine zentrale Kundendatenbank an. Im ausdrücklich aktivierten Laptop-Modus kann ein manueller Abgleich zusätzlich eine lokale Datei schreiben.")}</p>
        <p>{t("Ein Service Worker speichert App-Dateien und bereits geladene Seiten für die Offline-Nutzung. Sprache und weitere Einstellungen liegen ebenfalls lokal. Browser-Speicher ist keine verschlüsselte Sicherung und kann durch Geräteverlust, Zurücksetzen oder Speicherbereinigung verloren gehen.")}</p>
        <p>{t("Lokale Daten bleiben grundsätzlich gespeichert, bis Sie sie löschen oder der Browser sie entfernt. Einzelne Leads lassen sich im Cockpit löschen; das Löschen der Website-Daten in Ihrem Browser entfernt den lokalen App-Speicher. Exportierte Dateien und Kopien bei Empfängern müssen separat gelöscht werden.")}</p>
      </section>
      <section aria-labelledby="section-2" className="space-y-3"><h2 id="section-2" className="text-xl font-semibold text-foreground">{t("Hosting und notwendiges Cookie")}</h2>
        <p>{t("Die veröffentlichte Website wird über Lovable bereitgestellt. Online-Aufrufe und Serveraktionen übertragen technisch erforderliche Verbindungs- und Anfragedaten an die Hosting-Infrastruktur. Der Offline-Betrieb bereits gespeicherter Funktionen benötigt diese Aufrufe nicht.")}</p>
        <p>{t("Unser Hosting-Anbieter setzt ein unbedingt erforderliches Cookie. Es stellt sicher, dass jede geladene Seite aus derselben Version der Website stammt. Es enthält keine Informationen über Sie und läuft innerhalb von sieben Tagen ab.")}</p>
        <p>{t("Hosting-Vertrag, mögliche technische Protokolle und deren Löschfristen sowie Auftragsverarbeitung und internationale Übermittlungen müssen vor Freigabe mit den tatsächlichen Anbieterunterlagen abgeglichen werden.")}</p>
      </section>
      <section aria-labelledby="section-3" className="space-y-3"><h2 id="section-3" className="text-xl font-semibold text-foreground">{t("Besucherstatistiken und Klickaufzeichnung")}</h2>
        <p>{t("Auf der veröffentlichten Website sind Lovables Besucherstatistiken und Klickaufzeichnung aktiviert. Die Editor-Vorschau wird nicht gezählt. Diese Analyse verwendet keine Cookies, speichert nichts auf Ihrem Gerät, bewahrt keine IP-Adressen auf und identifiziert Besucher nicht.")}</p>
        <p>{t("Erfasst werden besuchte Seiten, Herkunft der Besucher, Land, Browser, Betriebssystem, Gerätetyp, Aufenthaltsdauer, Ladegeschwindigkeit und Fehler sowie angeklickte Schaltflächen und Links. Detaildaten werden 90 Tage und tägliche Zusammenfassungen ein Jahr aufbewahrt.")}</p>
        <p>{t("Wir zeichnen Klicks und andere Aktionen für jeden Besucher auf, sofern Ihr Browser kein Global-Privacy-Control-Signal sendet. Wir zählen grundlegende Besuchsstatistiken für jeden Besucher: besuchte Seiten, Verweildauer, Ladegeschwindigkeit und Fehler. Dies verwendet keine Cookies und identifiziert Sie nicht.")}</p>
        <p>{t("Lovable erhebt diese Daten für uns. Lovables Datenschutzerklärung erläutert den Umgang damit.")}</p>
        <a className="text-primary underline underline-offset-4" href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">lovable.dev/privacy</a>
      </section>
      <section aria-labelledby="section-4" className="space-y-3"><h2 id="section-4" className="text-xl font-semibold text-foreground">{t("Google-Firmensuche")}</h2>
        <p>{t("Eine ausdrücklich gestartete Suche übermittelt Suchtext, Zielland und Sprache über den App-Server an Google Places, je nach Einrichtung über Lovables Connector-Gateway oder direkt an Google. Die Ergebnisse enthalten Unternehmensdaten und können personenbezogene Angaben enthalten. Die gesamte lokale Kundenliste wird nicht als Teil der Suchanfrage übertragen.")}</p>
      </section>
      <section aria-labelledby="section-5" className="space-y-3"><h2 id="section-5" className="text-xl font-semibold text-foreground">{t("KI-Pitch")}</h2>
        <p>{t("Nur bei ausdrücklichem Start wird ein Prompt über den App-Server und Lovables KI-Gateway an den Modellanbieter OpenAI geschickt. Er kann Firmenname, Branche, Ort, Adresse, Bewertungen, Kampagne, Gesprächsstatus, Notizen und Kundenantworten enthalten. Der erzeugte Pitch wird wieder lokal gespeichert.")}</p>
        <p>{t("Übermitteln Sie keine sensiblen oder unnötigen personenbezogenen Angaben. Anbieterfristen, Verwendungsbedingungen und internationale Datenübermittlungen sind vor produktiver Nutzung zu prüfen; eine Garantie gegen Speicherung oder Training wird hier nicht behauptet.")}</p>
      </section>
      <section aria-labelledby="section-6" className="space-y-3"><h2 id="section-6" className="text-xl font-semibold text-foreground">{t("E-Mail und SMTP-Zugangsdaten")}</h2>
        <p>{t("Eigene SMTP-Einstellungen einschließlich Zugangsdaten liegen im Browser-Speicher. Beim Klick auf Senden werden Zugangsdaten, Empfänger, Betreff und Nachricht an den App-Server übermittelt, der den gewählten SMTP-Anbieter kontaktiert. Damit verlassen diese Daten Ihr Gerät, auch ohne zentrale Kundendatenbank. Ein mailto-Link öffnet dagegen Ihr eigenes E-Mail-Programm.")}</p>
        <p>{t("Verwenden Sie ein separates App-Passwort und eine verschlüsselte SMTP-Verbindung. Die derzeitige lokale Speicherung ist kein verschlüsselter Passwort-Tresor; gemeinsam genutzte oder ungeschützte Geräte sind ungeeignet.")}</p>
      </section>
      <section aria-labelledby="section-7" className="space-y-3"><h2 id="section-7" className="text-xl font-semibold text-foreground">{t("Website-Builder, Telefonie und Videocalls")}</h2>
        <p>{t("Beim Öffnen des MrErmin-Website-Builders können Firmenname, Branche, Ort, Adresse und Telefonnummer in der Link-Adresse übermittelt werden. Beim alternativen Lovable-Builder werden diese Angaben im Website-Prompt verwendet. Link-Adressen können in Browserhistorien und bei Empfängern sichtbar werden.")}</p>
        <p>{t("Telefon- und WhatsApp-Links übergeben die Rufnummer und gegebenenfalls Nachrichtentext an die jeweilige App. Videocall-Links öffnen Jitsi oder einen selbst gewählten Dienst, etwa Google Meet oder Zoom. Diese Anbieter verarbeiten Verbindungs-, Kommunikations- und gegebenenfalls Audio-/Videodaten nach ihren eigenen Bedingungen. LocalLift zeichnet selbst keine Gespräche auf; ein KI-Sprach-Debrief ist noch nicht verfügbar.")}</p>
      </section>
      <section aria-labelledby="section-8" className="space-y-3"><h2 id="section-8" className="text-xl font-semibold text-foreground">{t("Export, Weitergabe und Zero-Knowledge")}</h2>
        <p>{t("JSON-Sicherungen und andere Exporte enthalten lesbare Kundendaten und sind derzeit nicht Ende-zu-Ende-verschlüsselt. Sie bestimmen Empfänger und Übertragungsweg und müssen deren Berechtigung prüfen. Privacy-First beschreibt den lokalen Ansatz, nicht eine vollständige Verschlüsselung oder eine DSGVO-Zertifizierung.")}</p>
        <p>{t("Accounts und die Ende-zu-Ende-verschlüsselte Weitergabe per Relay oder P2P sind geplant, aber noch nicht umgesetzt. LocalLift ist derzeit kein vollständig realisiertes Zero-Knowledge CRM.")}</p>
      </section>
      <section aria-labelledby="section-9" className="space-y-3"><h2 id="section-9" className="text-xl font-semibold text-foreground">{t("Rechtsgrundlagen und Ihre Rechte")}</h2>
        <p>{t("Vor Freigabe sind die konkreten Rechtsgrundlagen je Verarbeitung festzulegen und zu dokumentieren. Je nach Zweck kommen insbesondere Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO), rechtliche Pflichten (lit. c), berechtigte Interessen nach Abwägung (lit. f) oder eine erforderliche Einwilligung (lit. a) in Betracht. Diese Aufzählung ersetzt keine Prüfung für den konkreten Betrieb.")}</p>
        <p>{t("Soweit die gesetzlichen Voraussetzungen erfüllt sind, haben Sie Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch. Eine Einwilligung kann mit Wirkung für die Zukunft widerrufen werden. Sie können sich bei einer zuständigen Datenschutzaufsichtsbehörde beschweren.")}</p>
        <p>{t("Für lokal verwaltete Kundendaten wenden sich Betroffene an die verantwortliche nutzende Firma. Für Website-Verarbeitungen erreichen Sie Björn Böttjer unter info@mrermin.de. Eine abschließende rechtliche Prüfung bleibt Voraussetzung für den Launch.")}</p>
      </section>
  </LegalPage>;
}
