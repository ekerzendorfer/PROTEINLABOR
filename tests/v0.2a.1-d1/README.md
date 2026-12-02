# V0.2a.1-D1 – kleine Prüfung der Referenzmarkierung

Dieser Prüfstand umfasst sechs gezielte Gruppen für D1. Die unveränderte
V0.2a.1-Datei ist der Parentvergleich. Die bewusst geänderte Referenzfarbe ist
**Hellgrün `#65a30d`**; eine Farbgleichheit mit der früheren orangefarbenen
Markierung wird ausdrücklich nicht erwartet.

**Abgeschlossener Lauf am 2. Dezember 2026: 6/6 Gruppen bestanden.**
Geprüfte D1-App-SHA-256:

```text
de86643f7f94157c5eeb70f23ca482250028605a1ed55fb40ebb8e1fed3050ba
```

## Wiederholen und Ergebnis lesen

Im Repository-Stamm:

```bash
node tests/v0.2a.1-d1/run.cjs
```

Der Lauf schreibt [results.json](results.json) mit Quellhashes, Einzelgruppen
und tatsächlich beobachteten Markervertices sowie die vollständige
[TAP-Ausgabe](results.tap). Er setzt die neue Appquelle explizit; Parent,
3Dmol-Build und Referenzfixture sind hashgebunden. `PROTEINLAB_HTML` und
`PROTEINLAB_3DMOL` können für abweichende Ablageorte gesetzt werden.

Der festgelegte 3Dmol-3.0.0-Build liegt normalerweise unter
`../protein-audit/3Dmol-3.0.0-pinned.js`; sein SHA-256 lautet:

```text
a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053
```

## Sechs Prüfgruppen

| Gruppe | Konkreter Nachweis |
|---|---|
| **1. Unmarkierter Parentvergleich** | Full/Pocket × drei Stile: identische tatsächliche Geometrie, Farbarrays, Atomstile, Verbindungskörper und Kamera. Die Appskripte unterscheiden sich nur in den vier freigegebenen Literalen für Namespace, Referenzfarbe, Labeltext und Mapping-Rückmeldung. |
| **2. Neue H94-Farbe** | In allen drei Stilen bei 0/45/80 % sind sämtliche H94-Atomschichten hellgrün. Die tatsächlichen RGB-Vertices enthalten die neue Farbe; auch alle vier Vertices der Koordinations-Donor-N-Kugel haben die richtige Farbe. Nicht markierte Atomstile entsprechen dem Parent. |
| **3. Aufhellung und Schutz** | In Full und Pocket werden alle erzeugten Protein-RGB-Vertices gegen die gleichmäßige Mischung mit Weiß geprüft. AZM, Zn, Verbindungskörper, Modellidentität, Geometrie, Kamera und globale Jmol-Palette bleiben erhalten. |
| **4. Navigation und Zuordnung** | Mapping einschließlich fehlender Anfangsposition, H94, Nummernlücke und Endposition bleibt unverändert. Rückmeldung, Legende und PNG-Label benennen die Markierung einheitlich als hellgrün. Bereichswechsel erhalten eigene Sequenzen, Quellen, beide Modelle, Kameras, Marker, Aufhellung und Verbindungskörper ohne Neuaufbau/Refit. |
| **5. Markierung entfernen/zeigen** | Entfernen führt exakt zur unmarkierten Parentdarstellung und erhält die Kamera. Erneutes Anzeigen stellt die D1-Markierung wieder her und führt denselben ausdrücklich vorgesehenen Rest-Fit wie der Parent aus. |
| **6. Reset und neue Referenz** | Reset, Defaults und erneutes Referenzladen beseitigen Marker und Aufhellung. Danach wird die unmarkierte Standarddarstellung wiederhergestellt. |

Die Marker-Sollwerte sind unabhängig als feste 8-Bit-Farben vorgegeben:

| Protein-Aufhellung | Sollfarbe für H94 |
|---:|---|
| 0 % | `#65a30d` |
| 45 % | `#aacc7a` |
| 80 % | `#e0edcf` |

Der erwartete PNG-Labeltext beginnt mit **„Hellgrün: P00918 …“**; die sichtbare
Legende nennt **„Referenzrest: hellgrün“**. Der neue Speicherpräfix lautet
`chemki.proteinlab.v02a1d1.`.

## Erhalt früherer Quellen

Die bestehenden Geometrie-, Farbbuffer- und Navigationshilfen werden gelesen,
aber nicht verändert. Der Lauf prüft die Hashes aller erfassten historischen
Tests und Berichte vor und nach seiner Ausführung. Er führt keine allgemeine
81-Gruppen-Suite erneut aus. Die Datei `layout.html` gehört zur separaten
Browserprüfung und wird von diesem Prüfstand weder bearbeitet noch ausgeführt.

## Grenzen

Die echte gepinnte 3Dmol-Geometrie und CPU-Rendertraversierung erzeugen die
geprüften Farbarrays und Materialien. Bei Stick-Impostern werden die
Vorzeichen als Shader-Metadaten behandelt; die tatsächlichen RGB-Beträge
werden verglichen. Für die allgemeine Aufhellung ist ein 8-Bit-Kanalschritt
Rundungs-/Interpolationstoleranz erlaubt, während geschützte Farben exakt
gleich bleiben müssen.

**Dieser Mock-Harness misst keine realen CSS-Höhen.** Die Höhe der linken
Referenzansicht gegenüber den rechten Bedienelementen sowie begrenzte mobile
Höhen müssen im wirklichen Browser geprüft werden. Dasselbe gilt für reale
Canvasgrößen, GPU-Resize, Pixel, native Eingabegesten und echte PNG-Inhalte.
Der Labeltest bestätigt den an den Renderer gegebenen Text, keine gerasterten
Beschriftungspixel. Transport, Speicher, Zwischenablage und Textsprites sind
simuliert.
