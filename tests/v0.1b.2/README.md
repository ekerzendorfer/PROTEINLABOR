# PROTEINLABOR V0.1b.2 – getrennte Import- und Zustandsprüfung

## Kamerakorrektur 1 – 1. Dezember 2026

Die Autorenprüfung meldete eine verschwindende mitgesteuerte Struktur.
`camera.test.cjs` prüft die tatsächlichen Kamera-, Zoom- und Zentrierungsmethoden
des gepinnten 3Dmol-Builds; ausschließlich das Zeichnen durch `show()` ist dabei
simuliert. Die um 100 Å versetzten Probe-Dateien reproduzieren den Fehler der
vollständigen View-Kopie. Beide Steuerrichtungen, verschiedene Modellgrößen,
relative Vergrößerung, eigene Zentren/Clipgrenzen sowie Aus, Richtungswechsel,
Rohansicht, Tausch, Neuimport, Neustart und ungültige Kamerawerte sind abgedeckt.

```bash
PROTEINLAB_HTML=versions/v0.1b.2/index.html node --test tests/core.test.cjs tests/v0.1b.2/imports.test.cjs tests/v0.1b.2/state.test.cjs tests/v0.1b.2/camera.test.cjs
```

[Prüfbericht](camera-revision-results.json) und [Testausgabe](camera-revision-results.tap)
nennen die tatsächlich geprüften Quellhashes. Derselbe Kameratest schlägt am
vorigen Stand in sieben von neun Gruppen fehl; die absichtlich fehlgeschlagene
[Kontrollausgabe](camera-before.tap) dokumentiert dies. Die korrigierte Fassung
besteht alle neun Kameragruppen und die 36 vorhandenen Sequenz-/Import-/Zustandsgruppen.
Die Kameramathematik ist damit geprüft. Die ergänzende WebGL-Sichtprüfung
wurde vom Autor am 1. Dezember 2026 bestanden; siehe [Freigabeprotokoll](../../docs/V0.1b.2_PRUEFUNG.md).

## Bisheriger Import- und Zustandsprüfstand

Dieser Prüfstand lädt `versions/v0.1b.2/index.html`. Er verändert weder die
veröffentlichte V0.1b.1 noch deren Prüfstände. Die 25 Prüfgruppen verwenden die
tatsächlichen Appfunktionen und Ereignisbehandlungen sowie den echten 3Dmol-Parser.

## Ausführen

Im Repository-Stamm:

```bash
node --test tests/v0.1b.2/imports.test.cjs tests/v0.1b.2/state.test.cjs
```

Für eine separat abgelegte Kopie des festgelegten Parser-Builds:

```bash
PROTEINLAB_3DMOL=/pfad/zu/3Dmol-3.0.0-pinned.js node --test tests/v0.1b.2/imports.test.cjs tests/v0.1b.2/state.test.cjs
```

Ergänzende Regression der unveränderten Sequenzfunktionen gegen die neue App:

```bash
PROTEINLAB_HTML=versions/v0.1b.2/index.html node --test tests/core.test.cjs
```

`imports.test.cjs` prüft Importgrenzen, Ketten-/Modellidentität, abgewiesene
Imports, Rendererfehler und tatsächlich selektierte PDB-Atome.
`state.test.cjs` prüft vollständigen Tausch/Rücktausch, Herkunft, Exporte,
Wiederherstellung, Defaults, Komplexkontext und veraltete Antworten. Jede
Testdatei lädt einen festen Snapshot des Kandidaten und nennt dessen SHA-256
sowie den SHA-256 des Parser-Builds. Ein Konsolenergebnis ist nur für diese
genannten Quelldateien gültig.

Der zuletzt protokollierte vollständige Lauf einschließlich der 11 bisherigen
Sequenzgruppen steht in [results.json](results.json), die unveränderte
Testausgabe in [results.tap](results.tap). Beide beziehen sich auf die dort
festgehaltenen Quellhashes. Die fokussierte Statusregression prüft für beide
Seiten einen abgewiesenen Folgeimport und anschließenden Hin-/Rücktausch:
Die jeweils leere Seite muss wieder „noch nicht geladen“ melden, statt einen
alten Import- oder Darstellungsfehler anzuzeigen.

## Synthetische Importdateien

**Die kurzen ACDE-/APDE-Dateien sind ausschließlich Importtests. Sie sind weder
experimentell bestimmte Proteinstrukturen noch berechnete Faltungen.** Es sind
künstliche Koordinaten für jeweils vier Reste mit N-, CA-, C- und O-Atomen.
Ein Koordinatenversatz unterscheidet die beiden Datensätze im Tauschtest.
Eine erfolgreich erkannte Sequenz bestätigt keine physikalisch sinnvolle Faltung.

- `fixtures/probe-acde.pdb`: Kette A, Sequenz ACDE, 16 Atome.
- `fixtures/probe-apde.pdb`: Kette A, Sequenz APDE, 16 Atome.
- `fixtures/probe-acde.cif`: derselbe ACDE-Testdatensatz im mmCIF-Format.

Zusätzliche Dateien für die manuelle Abnahme:

| Datei | Absicht und erwartetes Verhalten |
|---|---|
| `fixtures/keine-struktur.pdb` | Absichtlich keine Koordinaten. Der Import wird zurückgewiesen; eine zuvor geladene gültige Struktur bleibt mit ihrer bisherigen Quelle erhalten. |
| `fixtures/zwei-modelle.pdb` | Zwei künstliche Modelle mit je 16 Atomen. Mehrere Modelle werden ausdrücklich abgewiesen. |
| `fixtures/zwei-ketten-acde.pdb` | Zwei verschiedene Kettenkennungen A/B mit jeweils ACDE, insgesamt 32 Atome. Bei einer Ausgangssequenz ACDE bleibt die Kette zunächst ungewählt; erst die bewusste Auswahl von A oder B bestätigt deren volle Sequenzgleichheit. |

Für diese Prüfung wird eine eigene FASTA `>Probe` mit der Sequenz `ACDE`
übernommen. Die Dateien werden anschließend in Station 4 als Ausgangsstruktur
gewählt und geladen. Der gleiche klare Testvorbehalt gilt für sämtliche Dateien:
**Ein erfolgreicher Import oder eine volle Sequenzübereinstimmung bestätigt
keine echte Faltung, experimentelle Herkunft oder Modellqualität.**

`fixtures.cjs` stellt außerdem kontrollierte Fehl- und Mehrdeutigkeitsfälle
bereit: mehrere bzw. identische Ketten, Insertionscodes, mehrere Modelle,
unvollständige Kette, UNK, nicht endliche Koordinaten sowie reine Wasser-/Liganden-
Dateien und Inhalte ohne Koordinaten. Die Sollsequenzen sind explizite Testdaten.
Die Fixtures enthalten keinen nachgebauten App-Validator.

Bei der Prüfung der Fixtureformate am gesicherten 3Dmol-Build zeigte sich:
PDB-Modellgrenzen und PDB-Insertionscodes bleiben erhalten. Die beiden Modelle
des mmCIF-Mehrmodellfalls werden dagegen zu einem Atomarray zusammengelegt,
mmCIF-Insertionscodes gehen verloren. Deshalb dürfen die entsprechenden
App-Tests nicht lediglich die Zahl der vom Parser zurückgegebenen Arrays prüfen.
Der Validator muss diese Angaben bereits im Rohformat sicher berücksichtigen
oder den betreffenden Import ausdrücklich abweisen.

## Harness und Ausführungsgrenze

`harness.cjs` lädt die tatsächlichen Inline-Skripte der angegebenen App und den
echten lokalen 3Dmol-Build. PDB-/mmCIF-Parsing, Atome und Stilzustände stammen aus
3Dmol. DOM, Rendering, Speicher, Zwischenablage und Ladeantworten sind isolierte
Testobjekte. Das ersetzt keine Sichtprüfung oder Prüfung nativer Browserereignisse.

Es wird kein Browser gestartet und keine Netzverbindung aufgebaut. Eine verzögerte
Datei-/Netzantwort kann gezielt nach Tausch, Reset oder einer neueren Anfrage
freigegeben werden. Selbst bei gesetztem Abort-Signal bleibt die Antwort im
Harness absichtlich auslieferbar, um die eigenständige Prüfung veralteter
Antworten zu testen.

Standardziele sind `versions/v0.1b.2/index.html` und der bereits lokal gesicherte
feste 3Dmol-3.0.0-Build `../protein-audit/3Dmol-3.0.0-pinned.js`.
Der Build stammt von
<https://cdn.jsdelivr.net/npm/3dmol@3.0.0/build/3Dmol-min.js> und hat SHA-256
`a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053`.
Für andere Umgebungen können die Pfade mit
`PROTEINLAB_HTML` und `PROTEINLAB_3DMOL` gesetzt werden. Der Harness gibt die
SHA-256-Werte beider geladenen Quellen im Ergebnisobjekt zurück. Der Parser wird
nicht automatisch heruntergeladen; fehlt er, ist eine kontrollierte Fehlermeldung
statt eines stillen Ersatzparsers vorgesehen.
