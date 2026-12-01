# V0.2a.1 – drei Arbeitsbereiche und Anzeigelebenszyklus

Dieser neue Prüfstand überprüft die Auswahl **Sequenz & Mutation**,
**Strukturvergleich** und **Struktur & Funktion**. Er verändert keine App und
keine früheren Testdateien. Ein geführter Lernweg gehört nicht zu diesem Schritt.

## Wiederholbarer Gesamtlauf

Im Repository-Stamm:

```bash
node tests/v0.2a.1/run.cjs
```

Der Lauf schreibt den vollständigen [Ergebnisbericht](results.json) und fünf
TAP-Protokolle ausschließlich in diesen Ordner. Der Bericht enthält Quellhashes,
die Einzelgruppen und den Vorher-/Nachher-Nachweis für alle historischen Dateien.
Standardquelle ist `versions/v0.2a.1/index.html`; alternativ lässt sie sich über
`PROTEINLAB_HTML` setzen. Der feste 3Dmol-Build wird über `PROTEINLAB_3DMOL` oder
den vorhandenen Pfad `../protein-audit/3Dmol-3.0.0-pinned.js` geladen. Sein
SHA-256 muss exakt lauten:

```text
a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053
```

| Suite | Gruppen | Nachweis |
|---|---:|---|
| [Lebenszyklus](lifecycle-results.tap) | 11 | Neue Navigation, sichtbare Boxen, aufgeschobener Aufbau, Zustandserhalt und Fehlerfälle |
| [Referenzkontinuität](continuity-results.tap) | 10 | Validierte 3HS4-/AZM-/Zn-Identitäten, Zuordnung und Referenzzustände |
| [Geometrie](geometry-results.tap) | 7 | Tatsächliche Geometrie, Farbwerte, Verbindungskörper und verschobener Viewer |
| [Sequenz, Import, Zustand und Kamera](legacy-results.tap) | 45 | Bestehende fachliche und technische Regressionen |
| [Proteinfarben](fade-results.tap) | 8 | B4-Farbregler einschließlich C1-Äquivalenz bei 0 % |
| **Gesamt** | **81** | **Alle App-Prüfungen laufen gegen die V0.2a.1-Quelle** |

Die C1-Datei wird ausschließlich als unveränderter Sollvergleich der B4-Prüfung
bei 0 % geladen. Der Renderer und die offizielle 3HS4-Fixture sind hashgebunden.

## Neue konkrete Risiken

Die elf Gruppen prüfen zunächst die bewusste Auswahl ohne vorausgewählten
Arbeitsbereich. Die wirklichen Elternknoten der Panels werden aus dem HTML
rekonstruiert. Ein verborgener Vorfahr oder eine Nullbreite/-höhe ergibt eine
leere Box; eine Viewer-Erzeugung in solch einer Box lässt den Test scheitern.
Der Eintritt in einen leeren Bereich darf keinen Viewer erzeugen.

Ein Import, der nach dem Verlassen seines Bereichs fertig wird, bleibt als
geprüfte Quelle erhalten. Er darf weder einen Rendererfehler melden noch einen
versteckten Viewer anlegen. Erst beim Öffnen erfolgt der tatsächliche Aufbau.
Das gilt auch für die Referenz: genau ein Modellaufbau und ein endgültiger
Renderdurchlauf mit AZM A701 als Kugel-Stab-Modell, violettem Zn A301 und
ausgeblendeten anderen AZM-Molekülen. Weitere Navigation misst nur neu.

Vergleichs- und Referenzansicht behalten Quellen, Sequenzherkunft, Modelle,
Markierungen, Rohoverlay, Kamera, Farbregler und Verbindungskörper. Navigation
ändert keine Lade-Epochen. Reset und neue Quellen entwerten dagegen überholte
Anfragen oder aufgeschobene Darstellungen. Die Kamerakopplung überspringt
unsichtbare Vergleichsbereiche und setzt ihre vorhandene relative Skalierung
ohne erneutes Einpassen fort.

PNG-Schaltflächen folgen dem sichtbaren Ziel und seinem Kontext. Die linke
Vergleichsschaltfläche bietet keinen Export des anderswo stehenden
Referenzviewers an; der Kontextlink öffnet dessen Funktionsbereich. Ein
Resize-/Rendererfehler erhält die geprüfte Quelle und sperrt nur die betroffene
Darstellung sowie davon abhängige Paarfunktionen. Sequenzprüfung, Mutation und
FASTA funktionieren auch ohne 3D-Bibliothek.

Ein zusätzlicher fokussierter Test klärt das Risiko eines alten Canvasbildes
nach verstecktem Reset: Er führt die **echte gepinnte
`clear → show → renderer.render`-Kette** aus und prüft nach einer positiven
Kontrolle mit Molekülgeometrie die abschließende leere Draw-Submission.
`models.length === 0` allein genügt dabei ausdrücklich nicht.

## Bewusste Kompatibilitätsanpassungen

[legacy-preload.cjs](legacy-preload.cjs) führt die historischen Bedienaktionen
im jeweils zugehörigen Arbeitsbereich aus. Nach einer Sequenzaktion kehrt er
gegebenenfalls in den zuvor geöffneten 3D-Bereich zurück, damit dort die in
älteren Tests sofort geprüften neuen Modelle sichtbar aufgebaut werden.
Er überschreibt keine Appfunktion.

Die alte Speicherpräfix-Erwartung wird auf `chemki.proteinlab.v02a1.` gesetzt.
Genau zwei historische PNG-Erwartungen werden nur im Speicher angepasst:
Referenzexport über `btnShotPocket`; `btnShotWT` im Vergleich ist bei einer
Referenz deaktiviert. Die neuen Lebenszyklustests prüfen beide Exportwege
unabhängig. Jeder ersetzte Text muss genau einmal vorkommen; die historischen
Dateien selbst bleiben bytegleich.

## Grenzen

Die echte 3Dmol-Rendertraversierung, Modell-/Shape-Geometrie, Farbarrays,
Materialien und Kameramethoden laufen auf CPU. Die Vorfahrenstruktur und
sichtbaren Boxen werden gezielt simuliert. **CSS-Layout, reale Fokusbedienung,
Canvasgrößen und der tatsächliche GPU-Resize sind damit nicht geprüft.**

Der Blank-Test beobachtet die an den Renderer übergebene leere Szene, keine
GPU-Pixel. Transport, Speicher, Zwischenablage, Timer, Labels und PNG-Bytes sind
simuliert. Ein echter PNG-Inhalt, native Reglerbedienung, mobile Umbrüche und
die Bedienbarkeit beim Bereichswechsel bleiben Gegenstand der Browser- und
Autorenprüfung.
