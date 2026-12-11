# Aktuelle Aufgaben

- [x] Automatische Jitsi-Links je Lead, WhatsApp- und E-Mail-Einladungen, lokale Wiederverwendung und Hinweise zu Gastgeber-Anmeldung/Datenkosten; 77 Tests und Handyprüfung inklusive Neuladen, Sprachwechsel und Öffnen bestanden. Echter Audiocall auf dem Agenten-Handy nicht geprüft.

- [x] Echte Such-Übernahmezahlen und Speicherhinweise, Fokus auf neue Treffer, Ohne-Website- und Mit-Nummer-Filter, optionaler Nummernfilter bei Suche; 67 Tests und Handy-/Desktopprüfung mit kontrollierten Suchantworten, Neuladen, Website-Änderung, Rückrufsprung und gesperrtem Speicher bestanden. E-Mail-Versand unverändert; keine echte Google-Abfrage in dieser Prüfung.

- [x] Lovable- und beide Batch-Aktionen entfernt; MrErmin als einzige Hauptaktion zur Seitenerstellung erhalten. Desktop/Mobil, Onboarding-Link und Kundeneingaben geprüft; Sprachtests und automatischer Build erfolgreich.

- [x] Gesamte vorhandene Oberfläche Deutsch/Englisch, Englisch als Standard, offline-sicherer Sprachumschalter, lokalisierte Leitfäden, Nachrichten und Builder-/E-Mail-Entwürfe; 46 Tests und Desktop-/Mobilprüfung mit erhaltenen Kundendaten, Neuladen und Offline-Sprachwechsel bestanden.

- [x] Veröffentlichungsfehler „No such module assets/h3-v2“ diagnostiziert und vollständige Veröffentlichungskonfiguration wiederhergestellt; automatischer Build fehlerfrei, 42 Tests und Vorschau-Eingaben mit Neuladen geprüft.
- [ ] Korrigierte Version auf locallift.mrermin.de live bestätigen — wartet auf „Publish changes“ durch den Nutzer; bisher veröffentlichter Stand liefert weiterhin HTTP 500.

- [x] Cockpit gegen gesperrten Browserspeicher abgesichert, temporäre Datenhaltung kenntlich gemacht und Eintragsfehler isoliert; 42 Tests bestanden, ursprünglichen Absturz reproduziert und Offline-Eingaben, Sicherung, Suchpause sowie Navigation auf Desktop/Mobil ohne Absturz geprüft.

- [x] Suchsitzungs-Cookie und Vorbereitung entfernt; Same-Origin-Schutz, Cooldown und Stundenlimit erhalten. 38 Tests bestanden; echte cookiefreie Suche mit 20 Treffern und Erhalt nach Neuladen geprüft.

- [x] Zehn Google-Abfragen pro rollierender Stunde je laufender Instanz, Folgeseiten mitzählen, Teiltreffer erhalten und Wartezeit anzeigen; 39 Tests, Wartezeit-/Offline-Browserprüfung und fehlerfreier Build bestätigt, Google-Liveprüfung weiterhin ausstehend.

- [x] Vollständigen Admin-Stand aus 8c7390a wiederhergestellt; 13 Tests und Browserprüfung für Eingaben, Ändern, Löschen und Navigation bestanden

- [x] Pro Lead Kundenantwort und Rückruftermin lokal speichern; Ändern und bestätigtes Löschen ergänzt (13 Tests und Offline-Browserprüfung)

- [x] Offline-sichere lokale Lead-Verwaltung, explizite externe Aktionen, gespeicherte Suchaufträge ohne erfundene Treffer
- [x] Offline-Startvoraussetzungen dokumentieren und lokale Bedienung ohne Netz prüfen (9 Tests und Browserprüfung; kein frischer Laptop-Kompiliertest)

- [x] Akquise-Cockpit für Callcenter unter /admin (Leads, Leitfaden, Einwände, Status, Notizen)
- [x] Buttons "Build with Lovable" und "Build with MrErmin" je Lead
- [x] Telefonnummern: führende 0 -> Ländercode des Suchlandes, wa.me nur Ziffern (DACH, englischsprachige Länder, PH, ID) – Frontend und Python-Backend
- [ ] MrErmin Connect: Onboarding muss die übergebenen Felder (name, description, location, phone …) aus der URL lesen – wartet auf Änderung im Projekt MrErmin Connect
- [ ] Optional: Headless-API in MrErmin Connect zum vollautomatischen Anlegen – wartet auf Entscheidung
- [x] Alte Admin-Buttons ins Cockpit zurück (Suche, Batch, E-Mail-Batch, E-Mail, Kontakt speichern, Maps) und Popup-Blocker-Fehler bei Lovable-Buttons im Python-Admin behoben
- [x] Status/Notizen im Cockpit zentral über das Backend speichern (wenn Backend läuft)

- [x] Python-Laufzeit entfernt; gleicher Start und gleiches Cockpit, TypeScript-Suche, lokale JSON-Sicherung und Alt-Lead-Import; 26 Tests und Browserprüfung bestanden
- [x] Suchpasswort und Entsperrformular entfernt; automatischer Sitzungsschutz ohne Anmeldung und gemeinsame 15-Sekunden-Suchpause je laufender Instanz. 34 Tests und Browserprüfung bestanden; kein garantiertes Gratis-Kontingent.
- [x] Google-Liveprüfung in der Vorschau: ein Suchaufruf ohne Cookies lieferte 20 echte Treffer; Daten nach Neuladen erhalten. Veröffentlichte Adresse nicht separat geprüft.
- [x] 15 Sekunden Anfangs-Cooldown und Suchpause browserseitig eingebaut; tabübergreifende Sperre, Enter/erneute Suche, Neuladen und Offline-Suchaufträge geprüft (17 Tests und Browserprüfung, keine Google-Abfrage).
- [x] E-Mail-Versand über eigene SMTP-Zugangsdaten des Agenten; mit Test-Mailserver geprüft, echter Anbieter (Gmail o. ä.) nicht geprüft
- [ ] Frühere Site-/Claim-/Versions-/Übersetzungs-/Tunnel-Sonderfunktionen: nicht portiert; Builder-Rückmeldungen/Hosting-Zugang fehlen, alte JSON-Dateien erhalten
