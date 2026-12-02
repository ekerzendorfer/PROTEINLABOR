# V0.2a.2 – gezielte Prüfung des optionalen CA2-Lernwegs

Sechs Gruppen prüfen die neue Lernführung auf der vom Autor freigegebenen
D1-Basis. Es gibt keinen erneuten allgemeinen 81-Gruppen-Lauf. Die vorhandenen
Hilfen und historischen Testdateien werden unverändert gelesen.

## Wiederholen

Im Repository-Stamm:

```bash
node tests/v0.2a.2/run.cjs
```

Der Lauf schreibt [results.json](results.json) und die vollständige
[TAP-Ausgabe](results.tap). Er bindet App, D1-Basis, Renderer und PDB-Fixture
über SHA-256 und prüft die historischen Testdateien vor und nach dem Lauf.

Die V0.2a.2-App wird ausdrücklich als Testquelle gesetzt. `PROTEINLAB_HTML`
und `PROTEINLAB_3DMOL` erlauben abweichende Ablageorte. Der gepinnte 3Dmol-Build
liegt normalerweise unter `../protein-audit/3Dmol-3.0.0-pinned.js` und hat SHA-256
`a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053`.

## Sechs Gruppen

| Gruppe | Nachweis |
|---|---|
| **1. Bewusster Einstieg und Bestand** | Lernweg startet eingeklappt. Start, Weiter, Zurück und Einklappen laden oder zeichnen kein Molekül. 34 ausgewählte Fach-, Render-, Kamera-, Import-, Sequenz- und Lebenszyklusfunktionen sind bytegleich mit D1; dessen vollständiger Höhen-CSS-Block bleibt enthalten. |
| **2. Zustandserhalt** | Notizen und Lernschritt bleiben bei Schrittwechseln, Einklappen und Arbeitsbereichswechseln erhalten. Zwei geladene Modelle, Quellen, Geometrie, Linien und Kameras ändern sich dabei nicht; kein zusätzlicher Download, Modellaufbau oder Fit. |
| **3. Bewusste Lernansichten** | „Tasche mit His94 und Zink zeigen“ und „Übersicht … einstellen“ erzeugen dieselbe tatsächliche CPU-Geometrie, Farbe, Linienkörper und Kameraeinpassung wie die entsprechenden bisherigen D1-Bedienhandlungen. Radius, Stil, Referenzposition, Aufhellung und Toggles stimmen mit der Ansicht überein. |
| **4. Fehlende und verspätete 3D-Anzeige** | Ohne Referenz beziehungsweise bei fehlgeschlagenem WebGL-Aufbau bleiben Lernansichten gesperrt; Texte bleiben erreichbar. Eine verborgen fertig geladene Referenz wird beim Öffnen korrekt aufgebaut. Antworten auf einen vor dem Reset gestarteten Download werden verworfen. |
| **5. Rücksetzgrenzen** | Lernweg-Neustart mit Abbruch/Bestätigung betrifft nur die Notizen und Lernschritte. Neu laden, Komplex beenden und eine andere Struktur importieren erhalten die Notizen. „CA2-Beispiel neu beginnen“ und der vollständige Reset löschen den Lernzustand; fremde Speicherschlüssel bleiben erhalten. |
| **6. Speichern und Kopieren** | Wiederherstellung validiert Schema, Typen, Schrittgrenzen und Länge. Sie lädt keine 3D-Szene. Ungültige Daten werden gemeldet, blockierter Speicher nutzt den vorhandenen Sitzungsersatz. Eigene Texte bleiben wörtliche Textwerte. Zwischenablage-Erfolg, manueller Fallback und verspätete Antworten nach Bearbeitung/Reset werden geprüft. |

Die Untersuchungsansicht wird gegen die unveränderte D1-App geprüft. Dort
werden dieselben Einstellungen über die bereits abgenommenen Einzelaktionen
hergestellt. Das erwartete Ergebnis wird nicht mit einer zweiten Kopie der
neuen Lernansichtsfunktion erzeugt.

His94 wird bei 45 % Aufhellung unabhängig auf `#aacc7a` geprüft. Die Sollfarbe
muss die tatsächlich erzeugten Rendervertices erreichen, einschließlich der
vier Vertices der Kugel am koordinierenden Stickstoff NE2. Die jeweilige
Anzahl gefundener Markervertices steht im Ergebnisbericht.

## Grenzen

Die echte gepinnte 3Dmol-Geometrie und CPU-Rendertraversierung erzeugen die
verglichenen Geometrie-/Farbarrays und Materialien. DOM-Eingaben, Sichtbarkeit,
Transport, Speicher, Zwischenablage und Textsprites sind simuliert.

Dieser Teststand misst keine echten CSS-Höhen, mobilen Umbrüche oder
GPU-Pixel. WebGL-Ausfall wird durch einen gezielt fehlschlagenden
Viewer-Konstruktor simuliert. Tatsächliche GPU-Erzeugung, Größenänderung,
native Bedienung und PNG-Bildinhalt bleiben Browser-/Autorenprüfungen.

Die Kopiertickets verhindern veraltete Erfolgsmeldungen oder einen veralteten
manuellen Fallback. Ein bereits an den Browser übergebener Schreibauftrag für
die Zwischenablage kann dadurch nicht rückwirkend abgebrochen werden.

Die eigene `layout.html` ist ein getrenntes Werkzeug für die reale
Browserprüfung und wird von diesem Lauf weder ausgeführt noch verändert.
Der Teststand bewertet keine Schülerantwort automatisch als fachlich richtig.
