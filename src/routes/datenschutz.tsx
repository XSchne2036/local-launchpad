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
    ],
    links: [{ rel: "canonical", href: "https://locallift.mrermin.de/datenschutz" }],
  }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  return <LegalPage title={t("Datenschutzerklärung")}>
      <section aria-labelledby="section-0" className="space-y-3"><h2 id="section-0" className="text-xl font-semibold text-foreground">{t("Verantwortlicher und Geltungsbereich")}</h2>
        <p>{t("Diese Datenschutzerklärung gilt für die Website locallift.mrermin.de und die installierbare Web-App LocalLift. Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO) ist Björn Böttjer, Alte Landstr. 7, 79774 Albbruck, Deutschland, E-Mail: info@mrermin.de.")}</p>
        <p>{t("Der Betreiber ist für die Verarbeitung beim Besuch dieser Website und bei Kontaktanfragen verantwortlich. Für die Kundendaten, die Nutzer in LocalLift verwalten, und für ihre Akquise sind die jeweiligen Nutzer selbst Verantwortliche im Sinne der DSGVO.")}</p>
      </section>
      <section aria-labelledby="section-1" className="space-y-3"><h2 id="section-1" className="text-xl font-semibold text-foreground">{t("Lokale Kundendaten und Offline-Speicher")}</h2>
        <p>{t("Leads, Gesprächsnotizen, Kundenantworten, Rückrufzeiten, Anrufhistorie, Kampagnen und Einstellungen werden im Browser auf Ihrem Gerät gespeichert. Die veröffentlichte App legt dafür keine zentrale Kundendatenbank an. Im ausdrücklich aktivierten Laptop-Modus kann ein manueller Abgleich zusätzlich eine lokale Datei schreiben.")}</p>
        <p>{t("Ein Service Worker speichert App-Dateien und bereits geladene Seiten für die Offline-Nutzung; Sprache und weitere Einstellungen liegen ebenfalls lokal. Diese Speicherung ist für die von Ihnen gewünschte Funktion erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). LocalLift verschlüsselt den Browser-Speicher nicht; bei Geräteverlust, Zurücksetzen oder Speicherbereinigung gehen die Daten verloren. Für Sicherungen steht der Export zur Verfügung.")}</p>
        <p>{t("Lokale Daten bleiben grundsätzlich gespeichert, bis Sie sie löschen oder der Browser sie entfernt. Einzelne Leads lassen sich im Cockpit löschen; das Löschen der Website-Daten in Ihrem Browser entfernt den lokalen App-Speicher. Exportierte Dateien und Kopien bei Empfängern müssen separat gelöscht werden.")}</p>
      </section>
      <section aria-labelledby="section-2" className="space-y-3"><h2 id="section-2" className="text-xl font-semibold text-foreground">{t("Hosting und notwendiges Cookie")}</h2>
        <p>{t("Die veröffentlichte Website wird über Lovable bereitgestellt. Online-Aufrufe und Serveraktionen übertragen technisch erforderliche Verbindungs- und Anfragedaten an die Hosting-Infrastruktur. Der Offline-Betrieb bereits gespeicherter Funktionen benötigt diese Aufrufe nicht.")}</p>
        <p>{t("Unser Hosting-Anbieter setzt ein unbedingt erforderliches Cookie. Es stellt sicher, dass jede geladene Seite aus derselben Version der Website stammt. Es enthält keine Informationen über Sie und läuft innerhalb von sieben Tagen ab.")}</p>
        <p>{t("Technische Anfragedaten dienen der Auslieferung, Fehlerbehebung und Sicherheit der Website. Verarbeitet werden insbesondere IP-Adresse, Zeitpunkt, angeforderte Seite sowie Browser- und Geräteinformationen. Rechtsgrundlage ist unser berechtigtes Interesse an einem funktionsfähigen und sicheren Angebot (Art. 6 Abs. 1 lit. f DSGVO); das Cookie ist technisch erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Die unten beschriebene Besucheranalyse ist davon getrennt und bewahrt keine IP-Adressen auf.")}</p>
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
      <section aria-labelledby="section-5" className="space-y-3"><h2 id="section-5" className="text-xl font-semibold text-foreground">{t("KI-Pitch und Sprach-Debrief")}</h2>
        <p>{t("Nur bei ausdrücklichem Start wird ein Prompt über den App-Server und Lovables KI-Gateway an den Modellanbieter OpenAI geschickt. Er kann Firmenname, Branche, Ort, Adresse, Bewertungen, Kampagne, Gesprächsstatus, Notizen und Kundenantworten enthalten. Der erzeugte Pitch wird wieder lokal gespeichert.")}</p>
        <p>{t("Sprach-Debrief: Nur wenn Sie nach einem Anruf die Aufnahme starten, wird Ihre eigene gesprochene Zusammenfassung über den App-Server und Lovables KI-Gateway an OpenAI übermittelt, in Text umgewandelt und ausgewertet. Das Kundengespräch selbst wird nicht aufgezeichnet. LocalLift speichert die Aufnahme nicht; übernommene Notizen, Ergebnisse und Termine liegen lokal auf Ihrem Gerät.")}</p>
        <p>{t("Die Übermittlung erfolgt über verschlüsselte Verbindungen, jedoch nicht Ende-zu-Ende-verschlüsselt: App-Server, KI-Gateway und Modellanbieter verarbeiten die Inhalte, um das Ergebnis zu erzeugen. Für die Verarbeitung beim KI-Gateway und beim Modellanbieter gelten deren Datenschutzbestimmungen.")}</p>
      </section>
      <section aria-labelledby="section-6" className="space-y-3"><h2 id="section-6" className="text-xl font-semibold text-foreground">{t("E-Mail und SMTP-Zugangsdaten")}</h2>
        <p>{t("Eigene SMTP-Einstellungen einschließlich Zugangsdaten liegen im Browser-Speicher. Beim Klick auf Senden werden Zugangsdaten, Empfänger, Betreff und Nachricht an den App-Server übermittelt, der den gewählten SMTP-Anbieter kontaktiert. Damit verlassen diese Daten Ihr Gerät, auch ohne zentrale Kundendatenbank. Ein mailto-Link öffnet dagegen Ihr eigenes E-Mail-Programm.")}</p>
        <p>{t("LocalLift speichert die Zugangsdaten unverschlüsselt im Browser-Speicher Ihres Geräts. Wir empfehlen ein separates App-Passwort und eine verschlüsselte SMTP-Verbindung.")}</p>
      </section>
      <section aria-labelledby="section-pro" className="space-y-3"><h2 id="section-pro" className="text-xl font-semibold text-foreground">{t("Pro-Freischaltung und Zahlung")}</h2>
        <p>{t("Die Zahlung für LocalLift Pro läuft über PayPal (Europe) S.à r.l. et Cie, S.C.A., Luxemburg. PayPal verarbeitet Ihre Zahlungsdaten in eigener Verantwortung. Wir erhalten von PayPal Name, E-Mail-Adresse, Betrag und Zeitpunkt der Zahlung und verwenden diese Angaben für die Freischaltung und die Zahlungsabwicklung (Art. 6 Abs. 1 lit. b und c DSGVO). Nach bestätigter Zahlung werden E-Mail-Adresse und Freischaltcode im Cockpit angezeigt. LocalLift versendet derzeit keine automatische Lizenz-E-Mail.")}</p>
        <p>{t("Erst wenn Sie die PayPal-Zahlung öffnen, lädt Ihr Browser die PayPal-Schaltflächen und stellt eine Verbindung zu PayPal her. Die Erstellung und Prüfung Ihrer Bestellung läuft über den App-Server und den Lovable-Verbindungsdienst. LocalLift speichert die offene Bestellung mit einem Prüfwert auf Ihrem Gerät, damit Sie die Zahlung nach einer Unterbrechung erneut prüfen können.")}</p>
        <p>{t("Bei der Freischaltung werden Ihre E-Mail-Adresse und der Code an den App-Server übermittelt und dort geprüft, aber nicht gespeichert. Die Freischaltung liegt danach im Browser-Speicher Ihres Geräts.")}</p>
      </section>
      <section aria-labelledby="section-7" className="space-y-3"><h2 id="section-7" className="text-xl font-semibold text-foreground">{t("Website-Builder, Telefonie und Videocalls")}</h2>
        <p>{t("Beim Öffnen des MrErmin-Website-Builders können Firmenname, Branche, Ort, Adresse und Telefonnummer in der Link-Adresse übermittelt werden. Beim alternativen Lovable-Builder werden diese Angaben im Website-Prompt verwendet. Link-Adressen können in Browserhistorien und bei Empfängern sichtbar werden.")}</p>
        <p>{t("Wer im Cockpit „Mit MrErmin verbinden“ wählt, meldet sich auf mrermin.de an und gibt die Verbindung dort frei. LocalLift liest danach einmalig den Empfehlungscode und die E-Mail-Adresse des MrErmin-Kontos und speichert beides ausschließlich im Browser dieses Geräts. Den dabei von MrErmin ausgestellten Zugang verwendet der LocalLift-Server nur für diesen Abruf und speichert ihn nicht. Der Empfehlungscode wird anschließend an jeden MrErmin-Entwurfslink angehängt, damit MrErmin die Empfehlung dem Konto zuordnen kann. Die Verbindung ist freiwillig und lässt sich im Menü jederzeit trennen; Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.")}</p>
        <p>{t("Telefon- und WhatsApp-Links übergeben die Rufnummer und gegebenenfalls Nachrichtentext an die jeweilige App. Videocall-Links öffnen Jitsi oder einen selbst gewählten Dienst, etwa Google Meet oder Zoom. Diese Anbieter verarbeiten Verbindungs-, Kommunikations- und gegebenenfalls Audio-/Videodaten nach ihren eigenen Bedingungen. LocalLift zeichnet selbst keine Kundengespräche auf.")}</p>
      </section>
      <section aria-labelledby="section-8" className="space-y-3"><h2 id="section-8" className="text-xl font-semibold text-foreground">{t("Export und Weitergabe")}</h2>
        <p>{t("Einfache JSON-Sicherungen, Excel-Exporte und das geteilte Tagesergebnis enthalten lesbare Kundendaten. Die verschlüsselte Sicherung wird auf Ihrem Gerät mit einem von Ihnen gewählten Passwort verschlüsselt (AES-GCM); ohne das Passwort ist sie nicht lesbar, und wir können es nicht wiederherstellen. Empfänger und Übertragungsweg bestimmen Sie selbst.")}</p>
        <p>{t("Die verschlüsselte Übergabe an die Firma wird auf dem Gerät des Agenten mit dem öffentlichen Schlüssel der Firma verschlüsselt (ECDH P-256, AES-GCM); nur das gekoppelte Gerät der Firma kann sie öffnen. LocalLift erhält weder die Datei noch die Schlüssel; den Übertragungsweg wählen Sie selbst. Der Kopplungs-Link enthält nur den öffentlichen Schlüssel.")}</p>
        <p>{t("Benutzerkonten und eine automatische Übertragung zwischen Geräten gibt es derzeit nicht. LocalLift überträgt Sicherungen und Übergaben nicht selbst und erhält sie nicht.")}</p>
      </section>
      <section aria-labelledby="section-9" className="space-y-3"><h2 id="section-9" className="text-xl font-semibold text-foreground">{t("Rechtsgrundlagen und Ihre Rechte")}</h2>
        <p>{t("Die Bereitstellung und Absicherung der Website beruht auf unserem berechtigten Interesse an einem funktionsfähigen und sicheren Angebot (Art. 6 Abs. 1 lit. f DSGVO). Die cookie-freien Besucherstatistiken beruhen auf unserem berechtigten Interesse, Nutzung, Fehler und Bedienbarkeit des Angebots zu verstehen (Art. 6 Abs. 1 lit. f DSGVO). Funktionen, die Sie ausdrücklich starten – Firmensuche, KI-Pitch, Sprach-Debrief und E-Mail-Versand –, verarbeiten wir zur Bereitstellung der von Ihnen angeforderten Leistung (Art. 6 Abs. 1 lit. b DSGVO).")}</p>
        <p>{t("Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch (Art. 21). Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen. Außerdem können Sie sich bei einer Datenschutzaufsichtsbehörde beschweren (Art. 77 DSGVO).")}</p>
        <p>{t("Für lokal verwaltete Kundendaten wenden sich Betroffene an die verantwortliche nutzende Firma. Für Website-Verarbeitungen und Datenschutzanfragen erreichen Sie Björn Böttjer unter info@mrermin.de. Wir können lokale Daten auf fremden Geräten nicht aus der Ferne einsehen oder löschen.")}</p>
      </section>
      <section aria-labelledby="section-10" className="space-y-3"><h2 id="section-10" className="text-xl font-semibold text-foreground">{t("Kontaktanfragen und Aufbewahrung")}</h2>
        <p>{t("Wenn Sie uns per E-Mail kontaktieren, verarbeiten wir Ihre E-Mail-Adresse, gegebenenfalls Ihren Namen und den Nachrichteninhalt, um Ihr Anliegen zu beantworten. Empfänger sind der Betreiber und sein E-Mail-Anbieter. Bei vertragsbezogenen Anfragen ist Art. 6 Abs. 1 lit. b DSGVO die Grundlage, bei anderen Anfragen unser berechtigtes Interesse an der Beantwortung (Art. 6 Abs. 1 lit. f DSGVO).")}</p>
        <p>{t("Wir bewahren Kontaktkorrespondenz auf, solange sie zur Bearbeitung Ihres Anliegens benötigt wird. Soweit gesetzliche Aufbewahrungspflichten oder die Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen eine weitere Aufbewahrung erfordern, werden betroffene Informationen für diese Zwecke weiter aufbewahrt und danach gelöscht.")}</p>
      </section>
      <section aria-labelledby="section-11" className="space-y-3"><h2 id="section-11" className="text-xl font-semibold text-foreground">{t("Empfänger und Verarbeitung außerhalb der EU")}</h2>
        <p>{t("Abhängig von der verwendeten Funktion erhalten Lovable, Google, OpenAI, der gewählte SMTP-Anbieter oder ein von Ihnen geöffneter Kommunikations- oder Website-Dienst die jeweils beschriebenen Daten. Diese Anbieter können Daten auch außerhalb der EU und des EWR verarbeiten, insbesondere in den USA. Schutzmaßnahmen und Speicherdauer sind in den Datenschutzerklärungen der Anbieter beschrieben.")}</p>
        <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="mr-4 inline-block text-primary underline underline-offset-4">Lovable</a>
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="mr-4 inline-block text-primary underline underline-offset-4">Google</a>
        <a href="https://openai.com/policies/privacy-policy/" target="_blank" rel="noopener noreferrer" className="mr-4 inline-block text-primary underline underline-offset-4">OpenAI</a>
      </section>
      <section aria-labelledby="section-12" className="space-y-3"><h2 id="section-12" className="text-xl font-semibold text-foreground">{t("Widerspruch und Datenschutzaufsicht")}</h2>
        <p>{t("Sie können einer Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO aus Gründen widersprechen, die sich aus Ihrer besonderen Situation ergeben (Art. 21 DSGVO). Einer Verarbeitung für Direktwerbung können Sie jederzeit widersprechen. Richten Sie Ihren Widerspruch an info@mrermin.de beziehungsweise für Akquise durch eine andere Firma an diese Firma.")}</p>
        <p>{t("Sie können sich insbesondere an den Landesbeauftragten für den Datenschutz und die Informationsfreiheit Baden-Württemberg oder an die Aufsichtsbehörde Ihres Aufenthaltsorts wenden.")}</p>
        <a href="https://www.baden-wuerttemberg.datenschutz.de/" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">LfDI Baden-Württemberg</a>
      </section>
  </LegalPage>;
}
