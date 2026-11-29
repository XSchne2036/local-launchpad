# Frühere lokale Daten

Das Python-Backend und sein altes HTML-Dashboard sind entfernt. Keine Python-Installation und kein zweiter Prozess sind mehr nötig.

Start: `start.bat` im Projektstamm, Cockpit unter http://localhost:5000/admin. Auch `startbackend.bat` startet nur noch diese eine Anwendung.

Dieser Ordner bleibt zur verlustfreien Übernahme vorhandener Daten erhalten:

- `data/leads.json` wird auf ausdrücklichen lokalen Abgleich in die neue lokale Sicherung übernommen. Alternativ im Cockpit über Daten importieren auswählen.
- Vorhandene andere JSON-Dateien und `backend/.env` bleiben unberührt. Der bisherige private Google-Schlüssel aus `.env` kann weiterhin lokal verwendet werden.
- Neue Konfiguration: `.env.local` im Projektstamm; neue Sicherung: `data.local/workspace.json`.

Frühere SMTP-, Tunnel-, HTML-Site-, Übersetzungs- und Claim-Endpunkte wurden nicht portiert. Vollständiger Umfang und Grenzen stehen in der README im Projektstamm.
