# LocalLift — lokales Akquise-Cockpit

Frontend: TanStack Start / React / Tailwind. Optionaler lokaler Dienst: Python / FastAPI auf Port **8002**, JSON-Dateien statt externer Datenbank. Keine verpflichtende Lovable-Cloud-Verbindung.

## Laptop vorbereiten

**Wichtig:** Ein GitHub-Download enthält Quellcode, aber nicht alle installierten Bibliotheken. Ein vollständig frischer Laptop kann deshalb nicht allein mit dem Quellcode offline kompilieren. Bun (mit passender Node-Laufzeit für die Werkzeuge) und für den lokalen Dienst Python 3.10+ müssen vorhanden sein. Bibliotheken und plattformspezifische Binärdateien müssen vorab für genau dieses Betriebssystem installiert oder als Offline-Pakete bereitgestellt werden. Versionsbindung erfolgt über `bun.lock` und `backend/requirements.txt`.

Einmal mit Internet auf dem Zielrechner vorbereiten:

```bash
bun install --frozen-lockfile
python -m venv backend/.venv
# Windows: backend\.venv\Scripts\activate
# Linux/macOS: source backend/.venv/bin/activate
python -m pip install -r backend/requirements.txt
```

Für eine spätere **Offline-Python-Installation** auf gleicher Plattform können die Pakete vorab bereitgestellt werden:

```bash
python -m pip download -r backend/requirements.txt -d offline-wheels
# Danach ohne Internet:
python -m pip install --no-index --find-links=offline-wheels -r backend/requirements.txt
```

Auch Bun/Node-Pakete müssen vollständig lokal installiert oder im passenden Paketcache vorhanden sein; ein leerer Cache genügt nicht. Bereits installierte `node_modules` nicht ungeprüft zwischen unterschiedlichen Betriebssystemen kopieren. Keine Pakete werden beim Öffnen des Cockpits nachgeladen.

## Lokal starten (nach Vorbereitung ohne Internet)

```bash
bun run dev --host 127.0.0.1 --port 5000
```

Öffnen: **http://localhost:5000/admin**. Unter Windows startet `startfrontend.bat` denselben lokalen Entwicklungsserver.

Optional, in einem zweiten Terminal:

```bash
# Zuerst die vorbereitete Python-Umgebung aktivieren
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8002
```

Unter Windows: `startbackend.bat` (Python-Pakete müssen für dessen Python-Aufruf installiert sein). Der Dienst funktioniert auch ohne Google-Key für gespeicherte JSON-Daten. Konfiguration: `backend/.env`, siehe `backend/.env.example`. Private Schlüssel niemals in `VITE_*`-Variablen oder im Browser speichern.

Kompilieren mit lokal installierten Werkzeugen: `bun run build`. Ein Offline-Kompiliertest auf einem frisch vorbereiteten Laptop wurde hier nicht durchgeführt; die Offline-Bedienung und Persistenz des Cockpits werden separat getestet.

## Was lokal funktioniert

- Leads manuell anlegen, filtern, Gesprächsleitfäden und Einwände nutzen.
- Leads, Status, Notizen und offene Suchaufträge im Browser speichern und nach Neustart wieder öffnen.
- Kontaktkarten und eine JSON-Sicherung herunterladen; Builder-Links und E-Mail-Entwürfe lokal erzeugen.
- Über **Lokal abgleichen** die gespeicherten Leads des Python-Dienstes einlesen und ausstehende Status-/Notizänderungen übertragen. Dies geschieht nur auf Klick, nicht automatisch beim Öffnen oder beim Bearbeiten. Nicht bestätigte Änderungen bleiben ausstehend; lokale Änderungen werden nicht durch ältere Daten überschrieben.

Browserdaten sind an Browserprofil und Adresse gebunden. Ein anderer Port, Browser oder Laptop übernimmt sie nicht automatisch. Die JSON-Sicherung enthält Leads, Notizen und Suchaufträge und dient als portable Datensicherung; eine Wiederherstellungsoberfläche ist noch nicht vorhanden. Bei gesperrtem/vollem Browserspeicher erscheint eine Warnung statt einer falschen Speicherbestätigung. Manuell angelegte Leads verbleiben im Browser; gemeinsame Verwaltung dieser Leads ist noch nicht implementiert.

Die sechs mitgelieferten Beispielleads sind ausdrücklich Beispieldaten. Fehlende Google-Ergebnisse werden **nicht** durch erfundene Firmen oder Telefonnummern ersetzt.

## Aktionen mit Internet

Nur eine bewusste Aktion löst einen externen Zugriff aus:

- **Suchen / Erneut suchen:** Der lokale Python-Dienst benötigt Internet und `GOOGLE_PLACES_API_KEY` mit aktivierter Places API (New), um echte Google-Daten zu holen. Ohne Verbindung bleibt der Suchauftrag gespeichert, bestehende Leads werden nicht gelöscht. Kein automatischer Wiederholungsversuch beim Wiederverbinden.
- **Build with Lovable / MrErmin**, **WhatsApp** und **Maps** öffnen den jeweiligen externen Dienst. Ohne Internet können diese Dienste keine neuen Ergebnisse liefern; das lokale Cockpit bleibt bedienbar. Ein geöffneter Link zählt nicht automatisch als versendete Demo.
- **E-Mail-Batch:** benötigt den Python-Dienst und SMTP-Konfiguration/Verbindung. Bei fehlender Verbindung wird kein erfolgreicher Versand behauptet. Vor einem erneuten Versand nach Verbindungsabbruch den Versandstatus im Python-Admin prüfen, um Doppelversand zu vermeiden.
- `mailto:` öffnet den lokalen Mail-Client; tatsächliches Versenden benötigt dessen Verbindung. `tel:` öffnet den Telefonie-Client; ein echter Anruf benötigt dessen Telefonnetz/Verbindung.

`VITE_BACKEND_URL` kann optional im Frontend auf einen anderen Dienst zeigen (Standard: `http://localhost:8002`). `VITE_MRERMIN_URL` ändert das MrErmin-Ziel (Standard: `https://mrermin.wasmer.app`). Externe Dienste sind optional für lokale Verwaltung, aber ihre echten Leistungen lassen sich nicht offline ersetzen.

## Grenzen der Integration

Lovable verwendet Build-with-URL, keine lokale vollautomatische KI-Generierung. MrErmin öffnet `/onboarding` mit Unternehmensdaten in URL-Parametern; deren Übernahme benötigt weiterhin eine Änderung im separaten MrErmin-Projekt. Vollständige Google-OAuth-Verifizierung, automatische Rückmeldung aus den Buildern und durchgängige Plattform-Mehrsprachigkeit sind nicht als fertig implementiert anzusehen.

## Tests

```bash
bunx vitest run src/test/local-workspace.test.ts src/test/phone.test.ts --maxWorkers=2
```
