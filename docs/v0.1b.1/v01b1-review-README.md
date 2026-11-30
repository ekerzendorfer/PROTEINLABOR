# V0.1b.1-Zustandsreview reproduzieren

Benötigt werden diese beiden Dateien im selben Verzeichnis:

- `v01b1-review-check.cjs`
- `v01b1-review-harness.cjs`

Aufruf:

```bash
node v01b1-review-check.cjs /pfad/zum/kandidaten/index.html /pfad/zu/3Dmol-min.js ./review-results.json
```

HTML- und 3Dmol-Pfad sind Pflichtargumente. Der dritte Pfad ist optional; ohne ihn erfolgt nur Konsolenausgabe. Relative Pfade werden vom aktuellen Arbeitsverzeichnis aus aufgelöst. Das Ergebnisziel darf keine der beiden Eingabedateien sein; sein übergeordnetes Verzeichnis muss existieren.

Der Lauf verwendet Node.js (geprüft mit v24.22.3), keine npm-Abhängigkeiten und keine absoluten Scratchpfade. Die 3Dmol-Datei wird separat benötigt, nicht mitgeliefert und nicht heruntergeladen. Für die dokumentierten Ergebnisse wurde der am 30.11.2026 gesicherte Build vom offiziellen CDN <https://3dmol.csb.pitt.edu/build/3Dmol-min.js> verwendet:

- Version `3.0.0`, Git `3.0.0-dirty`, Commit `b351517bb2616ae627ef35a3d4319a3694ee1f3d`.
- Build-SHA-256: `07f31adf8c1ce44c46c3dcfbc46ed0a0d6b20d6ce170099c708b3c481a7f68df`.
- Kandidat-SHA-256 des bestandenen Nachprüflaufs: `52e657d9c2bb453bbebb7c99c05f3ec3460ef718c4de7081c21255b9b7d2f3a2`.

Die JSON-Ausgabe enthält die tatsächlich verwendeten HTML-/Buildhashes. Der Prozess endet bei fehlgeschlagener Assertion mit Exitcode 1. Im dokumentierten Nachprüflauf bestehen 17/17 Gruppen: die vorhandenen 13 Zustands-/Speicher-/Async-Gruppen und die vier konkret gemeldeten Gegenbeispiele. Das Programm prüft den echten Inline-Appcode, nicht eine nachgebaute Validatorimplementierung.

DOM, Storage, Clipboard, Timer und Netzantworten sind isolierte Testobjekte; PDB-Parsing, Atomselektion und Stilzustände verwenden echtes `3Dmol.GLModel`. Es gibt keine Livebrowseroperationen, externen Schreibvorgänge oder Downloads. Ein erfolgreicher Lauf ersetzt keine visuelle WebGL-/Browserabnahme.

Historie und Befunddetails: `v01b1-review.md`. Erstlauf: `v01b1-review-results.json`. Bestandene Nachprüfung: `v01b1-review-retest-results.json`. Der frühere Erstlauf bleibt als Auditnachweis erhalten.
