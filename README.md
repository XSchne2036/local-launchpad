# LocalLift — eine Anwendung, ein Start

LocalLift läuft vollständig in TanStack Start / TypeScript. Das Akquise-Cockpit und die Google-Suche gehören zu derselben Anwendung. Es gibt keinen Python-Prozess, keinen zweiten Admin und keinen Dienst auf Port 8002. Keine verpflichtende externe Datenbank.

## Laptop vorbereiten

Bun und eine passende Node-Laufzeit müssen installiert sein. Ein Quellcode-Download enthält keine installierten Bibliotheken; auf einem frischen Laptop ist eine rein offline erfolgende Erstinstallation ohne vorbereiteten Paketcache nicht möglich.

Einmal auf dem Zielrechner mit Internet:

```sh
bun install --frozen-lockfile
```

Danach mit vorhandenen Bibliotheken offline starten und kompilieren. Keine Bibliotheken werden beim Öffnen des Cockpits aus dem Internet nachgeladen. Für einen anderen Rechner/Betriebssystem die passenden Pakete und Binärdateien vorab bereitstellen.

## Einziger Start

**Windows:** `start.bat` aufrufen, dann **http://localhost:5000/admin** öffnen. Die alten Namen `startbackend.bat` und `startfrontend.bat` führen aus Kompatibilitätsgründen zum gleichen Start. Nur einen davon aufrufen; `--strictPort` verhindert einen zweiten Dienst auf einem Ausweichport.

**Linux/macOS:**

```sh
LOCALLIFT_LOCAL=1 bun run dev --host 127.0.0.1 --port 5000 --strictPort
```

Lokal kompilieren: `bun run build`. Ein Offline-Kompiliertest auf einem frisch vorbereiteten Windows-Laptop wurde hier nicht durchgeführt.

## Echte Google-Suche

### Laptop ohne Lovable-Abhängigkeit

`.env.example` nach `.env.local` kopieren und dort **GOOGLE_PLACES_API_KEY** für Places API (New) eintragen. Eine bereits vorhandene `backend/.env` wird für den bisherigen Google-Schlüssel weiterhin gelesen. Keine privaten Schlüssel in `VITE_*`-Variablen oder in Browserdaten speichern. `.env.local` und `data.local/` sind durch die vorhandene `*.local`-Regel von Git ausgeschlossen.

Der lokale Start erlaubt Such- und Dateizugriff nur bei ausdrücklichem lokalen Modus und Zugriff über localhost/127.0.0.1. Das ist kein öffentliches LAN-System. Der Google-Schlüssel wird nur serverseitig verwendet. Internet ist nur für den Klick auf Suchen nötig; ohne Verbindung bleibt der Auftrag gespeichert.

### Lovable-Vorschau / veröffentlichte Anwendung

Google Maps ist über die Google-Verbindung angebunden. Kein zusätzliches Suchpasswort und keine Anmeldung erforderlich. Erst beim ausdrücklichen Klick auf Suchen wird automatisch eine signierte HttpOnly-Suchsitzung eingerichtet (acht Stunden, mit dem vorhandenen serverseitigen Verbindungsschlüssel signiert); der anschließende Suchaufruf prüft sie vor Google-Abfragen. Beim Öffnen des Cockpits entsteht kein Netzaufruf.

15 Sekunden Anfangswartezeit und Suchpause gelten im Browser auch über mehrere Tabs. Zusätzlich lässt jede laufende Serverinstanz nur eine Suche gleichzeitig und höchstens einen Start alle 15 Sekunden zu; diese gemeinsame Pause gilt auch für verschiedene Browser derselben Instanz. Diese Bremse ist bewusst nur eine Best-Effort-Lösung: getrennte Serverinstanzen, Neustarts und neue Sitzungen verhindern keinen verteilten Missbrauch. Sie ist kein dauerhaftes Gesamtlimit und garantiert weder kostenlose Google-Abfragen noch Schutz vor allen fremden Kosten. Google-seitige Kontingente und Abrechnung separat begrenzen.

Es werden höchstens fünf Seiten mit je 20 Ergebnissen pro bewusst gestarteter Suche abgefragt; keine automatischen Wiederholungen, kein Polling, keine Detail-Abfrage pro Treffer. Google-Nutzung kann Kosten verursachen. Die echte Google-Suche wurde in der Agent-Sandbox nicht live geprüft; auf einer berechtigten Vorschau/veröffentlichten Adresse testen.

Zusätzlich gelten **zehn Google-Abfragen in den letzten 60 Minuten je laufender Instanz**, online und auf dem Laptop gemeinsam für alle Browser dieser Instanz. Jede tatsächlich versuchte Ergebnisseite zählt einzeln, auch bei Fehlern; ein Klick mit fünf Seiten kann fünf Plätze verbrauchen. Die elfte Abfrage wird vor dem Google-Aufruf blockiert. Bei Erreichen während einer mehrseitigen Suche bleiben bereits erhaltene Ergebnisse und der offene Suchauftrag lokal gespeichert. Die Suchbuttons zeigen die Wartezeit an; Notizen, Kontakte und Offline-Suchaufträge bleiben nutzbar. Der Zähler liegt nur im Arbeitsspeicher: Neustarts setzen ihn zurück, getrennte Instanzen teilen ihn nicht. Dies ist kein Monatsbudget, keine Begrenzung auf zehn Personen und keine Gratis-Garantie; die verwaltete Google-Verbindung bietet kein dauerhaftes Google-Gratis-Kontingent.

## Daten bleiben lokal

- Leads, Status, Notizen, Kundenantworten, Rückruftermine, Änderungen, Löschungen und Suchaufträge bleiben im bisherigen Browserspeicher (`ll-workspace-v1`).
- **Lokal abgleichen** schreibt auf dem Laptop ausdrücklich nach `data.local/workspace.json` und liest vorhandene lokale Datensätze ein. Erst nach erfolgreichem Schreiben werden Änderungen bestätigt; währenddessen neu eingegebene Gesprächsdaten bleiben ausstehend. JSON-Dateien werden atomar ersetzt; beschädigte Dateien nicht überschrieben.
- Beim ersten Dateiabgleich werden vorhandene **backend/data/leads.json** samt Gesprächsstatus und Notizen übernommen. Die alte Datei wird nicht verändert. Alle anderen alten JSON-Dateien bleiben ebenfalls unverändert erhalten.
- **Daten importieren** liest eine portable LocalLift-Sicherung oder eine frühere `leads.json` direkt vom Rechner, ohne Upload. Lokale Änderungen und Löschungen bleiben geschützt.
- **Sicherung herunterladen** exportiert Leads, Gesprächsdaten und Suchaufträge. Browserdaten sind an Adresse, Port und Browserprofil gebunden. Vor einem Wechsel sichern; danach importieren.
- Online gibt es bewusst keine zentrale geteilte Datendatei und keine verpflichtende Cloud-Datenbank. Der Online-Abgleich meldet dies ehrlich.
- Die sechs mitgelieferten Beispielleads sind gekennzeichnet. Fehlgeschlagene Google-Suchen erzeugen keine erfundenen Firmen.

## Buttons und Grenzen

Telefon, WhatsApp, Maps, vCard, E-Mail, Ändern, Löschen sowie Lovable- und MrErmin-Buttons bleiben im Cockpit. Die Builder-Batchauswahl stellt bis zu fünf Leads bereit. MrErmin öffnet `/onboarding` mit Firmendaten; die Datenübernahme muss weiterhin im separaten MrErmin-Projekt ergänzt werden. `VITE_MRERMIN_URL` kann das Ziel ändern.

**E-Mail-Batch (10)** bereitet pro Empfänger einen separat öffnenden E-Mail-Entwurf vor; tatsächlichen Versand übernimmt der lokale Mail-Client. Kein automatischer SMTP-Versand und keine falsche Versandbestätigung. Das ist nicht gleichbedeutend mit dem früheren Python-SMTP-Outreach.

Die früheren Python-Sonderfunktionen für automatische Übersetzungen, HTML-Site-/Claim-/Versionsverwaltung und gestartete cloudflared-Prozesse sind nicht in diese Umstellung portiert. Ihre JSON-Daten werden nicht gelöscht, aber die alten HTTP-Endpunkte gibt es nicht mehr. Webseiten werden über die beiden Builder erstellt; automatisches Hosting, Google-OAuth-Claim und Rückmeldungen aus den Buildern sind keine fertiggestellten Funktionen dieser Anwendung.

WhatsApp, Maps und Builder benötigen für ihre tatsächliche Leistung Internet. E-Mail- und Telefon-Links öffnen den eingerichteten lokalen Client. Ohne Verbindung bleibt das Cockpit nutzbar und behauptet keinen ausgeführten Versand oder Anruf.

## Tests

```sh
bunx vitest run src/test --maxWorkers=2
```
