# Änderungsprotokoll

## V0.1b.2 – Prüffassung, 30.11.2026

Separater Review-Zweig; **Autorenabnahme ausstehend**. Die Startdatei auf `main`
und die früheren Versionsdateien bleiben unverändert.

- Vollständiger Rollentausch von Sequenz, FASTA, Herkunft, Strukturquelle und Kettenwahl; umgekehrte Mutationsrichtung und konsistenter Rücktausch.
- Validierte PDB-/mmCIF-Importe vor Datenübernahme; Fehler erhalten die bisherige gültige Quelle mit eindeutiger Rückmeldung.
- Sichtbare Quellen-, Ketten- und Zuordnungsdaten. Nur kanonische, vollständige Gleichheit der modellierten Restfolge bestätigt die Sequenzzuordnung.
- Explizite Wahl bei mehreren identischen Ketten; keine Verkettung von Ketten oder Modellen. Mehrere Modelle und nicht sicher unterstützte CIF-Insertionsfälle werden erklärt abgewiesen.
- Konsistente Defaults, geprüfte Wiederherstellung und Entwertung veralteter Datei-, Netzwerk- und Kopierantworten nach Rollenwechseln.
- Getrennter 3HS4-Referenzkontext mit ausdrücklichem Beenden; kein automatischer Bezug auf eine eigene Sequenz oder Variante.
- Getrennte Daten- und Darstellungszustände; klare Fehlermeldungen bei nicht verfügbarer 3D-Darstellung, passende Sperren für PNG und Vergleichswerkzeuge.
- Fester 3Dmol-3.0.0-Releasebuild mit Integritätsprüfung; reproduzierbare Import-, Zustands-, Fach- und Reviewprüfungen.
- Geführte Autorenabnahme in neun Prüfgruppen mit sechs kleinen synthetischen Testdateien.

Einzelheiten: [Prüfprotokoll](docs/V0.1b.2_PRUEFUNG.md),
[Abnahme](docs/V0.1b.2_ABNAHME.md).

AZM-/Zn-Auswahl, Kontakte und 3HS4-Positionsmapping folgen in V0.1b.3.
Die neue Oberflächenführung ist Gegenstand von V0.2a.

## V0.1b.1 – freigegeben, 30.11.2026

Autorenabnahme am 30.11.2026: **„1–8 bestanden, V0.1b.1 freigegeben“.**
Übernahme der abgenommenen Anwendung als Startdatei auf `main`; gegenüber der
geprüften Versionsdatei ändern sich ausschließlich Seitentitel und Versionsbadge.

- Original `f537b61` bytegleich archiviert; die abgenommene Versionsdatei bleibt unverändert erhalten.
- Sichere DNA-Fragmentübersetzung, vollständige Zeichenprüfung, Stop- und Restabschnitte.
- Korrigierte synthetische 12-AS-Demo; vollständige CA2-Referenz getrennt.
- Strikte Einzelrecord-FASTA- und Punktmutationsprüfung; keine stille Zeichenlöschung.
- Sofortige Entwertung alter Ergebnisse, Strukturen und Kopierhilfen bei Änderungen.
- Explizite Preset-/Eigenwahl, klare Herkunft und kontextnahe Rückmeldungen.
- Eigener Speicherbereich, gezielter Reset und Weiterarbeit bei Speicherfehlern.
- Asynchroner 3D-Bibliotheksstart; Sequenzarbeit ohne WebGL möglich.
- Abgesicherte veraltete Lade-/Kopierantworten und konsistenter Modellstatus.
- Fachlich klare Bezeichnung von Rohansicht und geometrischen Kontakten.
- Reproduzierbare Prüfungen und geführte Autorenabnahme in acht Prüfgruppen.
- Autorenfreigabe dokumentiert; kompakte Übergabe für den Artikelchat hinterlegt.

Einzelheiten: [Prüfprotokoll](docs/V0.1b.1_PRUEFUNG.md),
[Abnahme](docs/V0.1b.1_ABNAHME.md).
