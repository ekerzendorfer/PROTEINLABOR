# Technischen PROTEINLABOR-Audit reproduzieren

Diese Dateien machen die vorhandenen Audit-Nachweise vom **30.11.2026** portabel. Das Prüfprogramm und seine Fälle wurden inhaltlich unverändert übernommen; geändert wurden ausschließlich die Dateipfade und die optionale Ergebnisausgabe. Es handelt sich um einen historischen Diagnosebericht zum damaligen Originalstand, nicht um eine neue Abnahmesuite für eine korrigierte App.

## Geprüfte Ausgangsdaten

- PROTEINLABOR-Basiscommit: `f537b61d36a2bd75c004eeb92294e23b27c2e694`.
- `index.html`, SHA-256: `3a084e85540e187860b0cf6ee137faed33751ba3bae6a83a5a15bf859415b2eb`.
- Von der Original-App verwendete Bibliotheksquelle: <https://3dmol.csb.pitt.edu/build/3Dmol-min.js>.
- Gesicherter 3Dmol-Build: `v3.0.0`, Git `3.0.0-dirty`, Commit `b351517bb2616ae627ef35a3d4319a3694ee1f3d`.
- 3Dmol-Datei, SHA-256: `07f31adf8c1ce44c46c3dcfbc46ed0a0d6b20d6ce170099c708b3c481a7f68df`.
- Verwendete Node.js-Version: `v24.22.3`; keine zusätzlichen npm-Pakete erforderlich.

Die Drittbibliothek ist **nicht Bestandteil dieser Ablage**. Für exakt dieselbe Reproduktion ist die separat vorhandene, unveränderte Bibliotheksdatei mit dem genannten Hash erforderlich. Der ursprüngliche CDN-Link ist unversioniert; eine spätere Antwort dieses Endpunkts kann einen anderen Build enthalten. Das Prüfprogramm lädt nichts herunter. Die Dateihashes lassen sich beispielsweise mit `sha256sum` kontrollieren.

## Aufruf

```bash
node technical-repro.cjs /pfad/zu/PROTEINLABOR/index.html /pfad/zu/3Dmol-min.js ./technical-results.json
```

Argumente:

1. Pfad zur zu prüfenden HTML-Datei.
2. Pfad zum separat vorhandenen 3Dmol-Build.
3. Optional: Pfad für die JSON-Ergebnisdatei. Ohne dieses Argument wird keine Ergebnisdatei geschrieben.

Relative Pfade beziehen sich auf das aktuelle Arbeitsverzeichnis. Das Zielverzeichnis für die optionale Ergebnisdatei muss bereits existieren; HTML- und Bibliotheksdatei werden als Ausgabeziel abgelehnt. Ergebnisse erscheinen zusätzlich auf der Konsole. Die erwarteten 3Dmol-Meldungen zu den unbekannten Farbschemata `bfactor` und `residue` gehören zu den dokumentierten Befunden; für maschinelle Weiterverarbeitung die JSON-Ergebnisdatei verwenden.

## Was dieser Nachweis ausführt

Das Programm liest das tatsächliche Inline-Skript aus der HTML-Datei und führt die bereits vorhandenen Eingabe-, FASTA-, Mutations-, Zustands-, Import-, Overlay- und Speicherreproduktionen aus. DOM, Storage, Clipboard, Downloads, Timer und Netzantworten sind kurzlebige In-Memory-Testobjekte. PDB-Parsing, Atomselektion und Stilzustände verwenden die echte `GLModel`-Klasse des angegebenen Builds.

Es wird kein Browser geöffnet, kein Live-Storage zurückgesetzt und kein externer Dienst beschrieben. Die Nachweise ersetzen keine visuelle WebGL-/Browserabnahme. Die separat dokumentierten zusätzlichen wissenschaftlichen 3HS4-Auswertungen werden von diesem Programm nicht nachträglich als neue Fälle aufgenommen.

Ein erfolgreicher Prozesslauf bedeutet, dass die Diagnose ausgeführt wurde; er behauptet nicht, die Original-App sei fehlerfrei. Die fachliche Einordnung steht im zugehörigen technischen Auditbericht. Mit den oben genannten Eingabedateien erzeugt die portable Fassung dasselbe JSON-Ergebnis wie die vorhandene ursprüngliche Auditfassung; dies wurde nach der Pfadanpassung überprüft.

## Einordnung im Gesamtaudit

Die [Erstanalyse](../PROTEINLABOR_ERSTANALYSE_2026-11-30.md) führt fachliche, technische und didaktische Befunde zusammen. Die Detailberichte [Technik](TECHNIK.md), [Fachprüfung](FACHPRUEFUNG.md) und [Bedienung](BEDIENUNG.md) dokumentieren ihre jeweiligen Methoden und Grenzen. Die Zusammenfassung enthält den zusammengeführten Vorschlag der Analyse für die Reihenfolge künftiger Arbeitspakete; eine Autorenfreigabe dieser Pakete ist damit nicht vorweggenommen.
