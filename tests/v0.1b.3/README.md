# V0.1b.3 – gezielte Referenz- und Regressionstests

Die Tests führen die wirklichen App-Handler und den gepinnten **3Dmol-3.0.0-Build**
aus. Koordinatenparser, Atomselektion, Atomstile, Einpassen und Kameratransformen
sind echte Bibliotheksfunktionen. DOM, WebGL-Zeichnung, Labels, Netzwerkantworten,
Zwischenablage und PNG-Bytes sind simuliert.

**Ergebnis am 1. Dezember 2026: 59/59 Hauptgruppen bestanden.** Der geprüfte
Kandidat hat SHA-256
`26732a6e115d3e8af5d7997566f053a072e725e05c8d998c4ffbe5b6985c58b0`.
Die vier zusätzlichen, überlappenden Vorher-/Nachher-Kontrollen zeigen auf b.2
die vier erwarteten Fehler und bestehen auf genau dieser b.3-Datei vollständig.

## Prüfumfang

Der Hauptlauf umfasst **59 Testgruppen**: 14 neue Referenzgruppen und die 45
bisherigen Gruppen (11 Sequenz-, 13 Import-, 12 Zustands- und 9 Kameragruppen).
Die historischen Testdateien bleiben unverändert. `legacy-preload.cjs` stellt
ausschließlich den vom bestehenden Speicherprüfstand erwarteten Namensraum auf
`chemki.proteinlab.v01b3.` um. Die App selbst bleibt unverändert unter Test.

| Neue Gruppe | Geprüftes Verhalten |
|---|---|
| Referenz und Endstile | Genau AZM A701 und Zn A301, sichtbare Zn-Kugel, AZM mit Kugeln und Sticks; frühere generische HET-Stile überschreiben sie nicht. |
| Einheitliche Auswahl | 6-Å-Pocket mit genau 19 und 4-Å-Pocket mit genau 11 unabhängig festgelegten Proteinresten; Zoom umfasst 13 AZM-Atome und das eine Zn-Atom. |
| Darstellungsmodi | Cartoon und Stick bleiben kombiniert; polare Zusatzkugeln werden nicht versehentlich auf C erweitert. Ball&Stick zeigt bewusst alle Atome. Bei 2 und 2,5 Å geht keine innere Zone über den gewählten Radius hinaus. |
| Kontaktzone | AN → AUS → AN ändert und restauriert die tatsächlichen Atomstile; die echte Kameralage bleibt erhalten. |
| O/N-Linien | Genau neun vollständige Paare mit den richtigen Atomen; kein Wasserstoffbrückennachweis behauptet. Löschen und sofortiges Wiedereinschalten funktionieren. |
| Zn-Koordination | Vier durch PDB-LINK dokumentierte Partner mit den überprüften Koordinatenabständen; getrennte Schaltzustände für Zn- und O/N-Linien. |
| Radiusgrenzen | Leer, 0, negativ, unter 2, über 15, NaN und unendlich erhalten die letzte gültige Ansicht und erzeugen eine verständliche Rückmeldung. 2 und 15 sind zulässig. |
| Ungültige Referenz | Fehlendes/falsch nummeriertes AZM, fehlendes Zn, fehlender Partner, geänderte Restfolge oder Nummerierung, fehlende LINK-Daten und unpassende Zn-Geometrie ersetzen keine gültige Quelle. |
| Referenzmapping | Alle 260 Positionen gegen die unabhängig aus mmCIF und UniProt erstellte Zuordnung; UI-Fälle für fehlende 1–3, Nummerierungslücke 125/126 und Endposition 260; keine allgemeine Zuordnung außerhalb des Referenzkontexts. |
| Rechter Import | Rechte Struktur-/Kettenwahl erhält die vollständige linke Referenzansicht samt Linien, Markierung und Kamera. |
| Verlassen/Rücksetzen | Linker Neuimport, Verlassen, CA2-Neustart und Reset entfernen Referenzzustände und sperren ihre Werkzeuge. |
| Verspätete Antworten | Veraltete Referenzantworten überschreiben keinen inzwischen gewählten Zustand. |
| Darstellungsfehler | Ein späterer Renderfehler erhält die geprüfte Quelle und sperrt PNG/Zeichenwerkzeuge; erneutes Laden stellt die Darstellung wieder her. |
| PNG-Ansteuerung | Export nutzt die aktuelle Szene, verändert weder Daten noch Linien oder Kamera und erzeugt den Downloadaufruf. |

Die Sollwerte liegen als feste Dateien mit Quellenhinweisen unter
[fixtures/SOURCES.md](fixtures/SOURCES.md). Die offizielle PDB-Datei ist
unverändert; die synthetischen b.2-Dateien werden ausschließlich für unabhängige
Vergleichs- und Zustandsprüfungen verwendet.

## Ausführen

Vom Repository-Hauptverzeichnis aus, mit Node.js und der vorhandenen gepinnten
Bibliothek:

Bezugsquelle des festgelegten Builds:
<https://cdn.jsdelivr.net/npm/3dmol@3.0.0/build/3Dmol-min.js>.
Die Datei lokal speichern und bei Bedarf ihren Pfad mit `PROTEINLAB_3DMOL`
angeben; die SHA-256-Prüfung unten verhindert einen unbemerkten Buildwechsel.

```bash
node tests/v0.1b.3/run.cjs
node tests/v0.1b.3/compare.cjs
```

Standardmäßig liegt der Prüfbuild neben dem Repository unter
`../protein-audit/3Dmol-3.0.0-pinned.js`. Eine andere lokale Kopie kann über
`PROTEINLAB_3DMOL` angegeben werden. Der Hauptlauf verweigert einen anderen
SHA-256 als
`a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053`.

Der Kandidat ist `versions/v0.1b.3/index.html`; `PROTEINLAB_HTML` erlaubt eine
andere ausdrücklich gewählte Prüffassung. Der Lauf schreibt den tatsächlich
geprüften Apphash in [results.json](results.json) und kontrolliert, dass sich
die Datei während des Laufs nicht verändert hat.

## Vorher-/Nachher-Kontrolle

Vier versionsunabhängige Endzustandsprüfungen in `regression-controls.cjs`
werden zusätzlich auf V0.1b.2 und V0.1b.3 ausgeführt:

1. sichtbares Zink und vollständiger Ligandenstil;
2. exakt 19 Proteinreste im 6-Å-Pocket um A701;
3. tatsächlich aufgehobene Kontaktmarkierung;
4. sofort wieder zeichnende O/N-Taste nach dem Löschen.

Bei V0.1b.2 sind **vier Fehlschläge erwartet**; sie dokumentieren die früheren
Fehler und sind keine fehlgeschlagenen Abnahmetests des neuen Kandidaten.
Bei V0.1b.3 müssen dieselben vier Prüfungen bestehen. Diese Kontrollen
überlappen die Hauptsuite und werden **nicht zu deren Gruppenzahl addiert**.
Nachweis: [comparison-results.json](comparison-results.json),
[negative-control-b2.tap](negative-control-b2.tap) und
[positive-control-b3.tap](positive-control-b3.tap).

## Grenzen

Der Prüfstand erzeugt keine echten WebGL-Pixel und untersucht keine tatsächlich
gerenderte PNG-Datei. Der PNG-Test belegt Exportansteuerung und unveränderte Szene,
nicht Lesbarkeit oder Bildqualität. Die Datenquelle im Lauf ist eine feste
offizielle Datei; Live-Download, Browserbedienung und sichtbare Darstellung
gehören weiterhin zum ergänzenden Durchlauf des Autors. **Eine bestandene
Automatikprüfung ersetzt nicht die Autorenfreigabe zur Veröffentlichung auf
`main`.**
